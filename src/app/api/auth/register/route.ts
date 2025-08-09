// src/app/api/auth/register/route.ts
import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { roles } from "@/db/schema/roles";
import { randomBytes, createHash } from "crypto";
import { eq } from "drizzle-orm";
import { validatePassword, validatePasswordConfirmation } from "@/lib/passwordValidation";
import { withSimpleAuditLog } from "@/utils/withAuditLog";

// Helper function to extract client information from request
function getClientInfo(req: Request) {
  const userAgent = req.headers.get('user-agent') || 'Unknown';
  const forwardedFor = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const ip = forwardedFor?.split(',')[0] || realIp || 'Unknown';
  
  return {
    userAgent,
    ip,
    timestamp: new Date().toISOString()
  };
}

function sha256(str: string) {
  return createHash("sha256").update(str).digest("hex");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const clientInfo = getClientInfo(req);

    // Validate password strength
    try {
      const passwordValidation = await validatePassword(body.password);
      if (!passwordValidation.isValid) {
        return NextResponse.json(
          { error: "Password does not meet security requirements" },
          { status: 400 }
        );
      }
    } catch (error) {
      console.error('Password validation error:', error);
      
      // Audit log: Password validation system error
      await withSimpleAuditLog(
        async () => ({ error: "Error validating password" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "REGISTER_FAILED_PASSWORD_VALIDATION_ERROR",
        "user_registration",
        { 
          attemptedEmail: body.email,
          attemptedUsername: body.username,
          error: error instanceof Error ? error.message : 'Unknown error',
          clientInfo 
        }
      );

      return NextResponse.json(
        { error: "Error validating password" },
        { status: 500 }
      );
    }

    // Validate password confirmation
    if (!validatePasswordConfirmation(body.password, body.confirmPassword)) {
      return NextResponse.json(
        { error: "Passwords do not match" },
        { status: 400 }
      );
    }

    // Check if user already exists by email
    const existingByEmail = await db
      .select()
      .from(users)
      .where(eq(users.ubcEmail, body.email));

    if (existingByEmail.length) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 },
      );
    }

    // Check if username already exists
    const existingByUsername = await db
      .select()
      .from(users)
      .where(eq(users.username, body.username));

    if (existingByUsername.length) {
      return NextResponse.json(
        { error: "Username already taken" },
        { status: 409 },
      );
    }

    // create salted SHA-256 hash
    const salt = randomBytes(16).toString("hex");
    const passwordHash = sha256(salt + body.password);

    // INSERT … RETURNING everything
    const [row] = await db
      .insert(users)
      .values({
        ubcEmail: body.email,
        username: body.username,
        legalFirst: body.first,
        legalLast: body.last,
        passwordHash: `${salt}:${passwordHash}`,
        isVerified: true, // User already verified email during registration
      })
      .returning(); // row now contains camel-case keys
    console.log("inserted →", row); // ← proves which DB we hit

    // Assign default "student" role to new user
    await db.insert(roles).values({
      userId: row.id,
      role: body.role || "student", // Use selected role or default to student
      assignedBy: null, // Self-assigned during registration
    });

    console.log("Inserted user row →", row); // prints to server log
    console.log("Assigned student role to user →", row.id);
    
    // Audit log: Successful registration
    await withSimpleAuditLog(
      async () => ({ success: true, userId: row.id }),
      { id: row.id, email: row.ubcEmail, roles: [body.role || "student"] },
      "REGISTER_SUCCESS",
      "user_registration",
      { 
        registeredEmail: row.ubcEmail,
        registeredUsername: row.username,
        registeredRole: body.role || "student",
        clientInfo 
      }
    );
    
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Sign-up failed:", err);
    
    // Audit log: System error during registration
    try {
      await withSimpleAuditLog(
        async () => ({ error: "System error" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "REGISTER_FAILED_SYSTEM_ERROR",
        "user_registration",
        { 
          error: err instanceof Error ? err.message : 'Unknown error',
          clientInfo: getClientInfo(req)
        }
      );
    } catch (auditError) {
      console.error("Failed to log audit event:", auditError);
    }
    
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}
