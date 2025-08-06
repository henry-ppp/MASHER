// src/app/api/auth/login/route.ts
import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { roles } from "@/db/schema/roles";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";
import { generateToken } from "@/lib/auth/jwt";
import { withSimpleAuditLog } from "@/utils/withAuditLog";

function sha256(str: string) {
  return createHash("sha256").update(str).digest("hex");
}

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

export async function POST(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const { emailOrUsername, password, rememberMe } = body;
    const clientInfo = getClientInfo(req);

    if (!emailOrUsername || !password) {
      // Audit log: Missing credentials
      await withSimpleAuditLog(
        async () => ({ error: "Missing credentials" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "LOGIN_FAILED_MISSING_CREDENTIALS",
        "user_authentication",
        { emailOrUsername: emailOrUsername ? 'provided' : 'missing', clientInfo }
      );

      return NextResponse.json(
        { error: "Email/Username and password are required" },
        { status: 400 }
      );
    }

    // Find user by email or username
    let user = await db.query.users.findFirst({
      where: eq(users.ubcEmail, emailOrUsername)
    });

    // If not found by email, try username
    if (!user) {
      user = await db.query.users.findFirst({
        where: eq(users.username, emailOrUsername)
    });

    if (!user) {
      // Audit log: User not found
      await withSimpleAuditLog(
        async () => ({ error: "User not found" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "LOGIN_FAILED_USER_NOT_FOUND",
        "user_authentication",
        { attemptedEmail: emailOrUsername, clientInfo }
      );

      return NextResponse.json(
          { error: "Invalid email/username or password" },
        { status: 401 }
      );
      }
    }

    // Verify password
    const [salt, storedHash] = user.passwordHash.split(':');
    const passwordHash = sha256(salt + password);

    if (passwordHash !== storedHash) {
      // Audit log: Invalid password
      await withSimpleAuditLog(
        async () => ({ error: "Invalid password" }),
        { id: user.id, email: user.ubcEmail, roles: ['user'] },
        "LOGIN_FAILED_INVALID_PASSWORD",
        "user_authentication",
        { attemptedEmail: emailOrUsername, clientInfo }
      );

      return NextResponse.json(
        { error: "Invalid email/username or password" },
        { status: 401 }
      );
    }

    // Check if user is verified
    if (!user.isVerified) {
      // Audit log: Unverified user attempt
      await withSimpleAuditLog(
        async () => ({ error: "User not verified" }),
        { id: user.id, email: user.ubcEmail, roles: ['user'] },
        "LOGIN_FAILED_UNVERIFIED_USER",
        "user_authentication",
        { attemptedEmail: emailOrUsername, clientInfo }
      );

      return NextResponse.json(
        { error: "Please verify your email before logging in" },
        { status: 403 }
      );
    }

    // Check if user is deactivated
    if (user.isDeleted) {
      // Audit log: Deactivated user attempt
      await withSimpleAuditLog(
        async () => ({ error: "User account deactivated" }),
        { id: user.id, email: user.ubcEmail, roles: ['user'] },
        "LOGIN_FAILED_DEACTIVATED_USER",
        "user_authentication",
        { attemptedEmail: emailOrUsername, clientInfo }
      );

      return NextResponse.json(
        { error: "Your account has been deactivated. Please contact an administrator." },
        { status: 403 }
      );
    }

    // Get user roles
    const userRoles = await db.query.roles.findMany({
      where: eq(roles.userId, user.id)
    });

    console.log('Login - User ID:', user.id);
    console.log('Login - User email:', user.ubcEmail);
    console.log('Login - User roles from DB:', userRoles.map(r => r.role));

    // Generate JWT token with session tracking
    const token = generateToken({
      id: user.id,
      userId: user.id,
      email: user.ubcEmail,
      username: user.username,
      roles: userRoles.map(r => r.role)
    }, rememberMe);

    // Extract session information from the generated token
    const { verifyToken } = await import("@/lib/auth/jwt");
    const sessionInfo = verifyToken(token);

    const userResponse = {
      user: {
        id: user.id,
        email: user.ubcEmail,
        username: user.username,
        firstName: user.legalFirst,
        lastName: user.legalLast,
        preferredName: user.preferredName,
        avatarUrl: user.avatarUrl,
        roles: userRoles.map(r => r.role)
      },
      token
    };

    console.log('Login - Response being sent to frontend:', JSON.stringify(userResponse, null, 2));

    // Check for term reminders if user is an instructor
    if (userRoles.some(role => role.role === 'instructor')) {
      try {
        console.log(`🔔 Checking term reminders for instructor ${user.id}...`);
        const { notificationService } = await import('@/lib/notifications/notificationService');
        await notificationService.checkAndSendTermRemindersForUser(user.id);
        console.log(`✅ Term reminders checked for instructor ${user.id}`);
      } catch (reminderError) {
        console.error('❌ Error checking term reminders during login:', reminderError);
        // Don't fail the login if reminder check fails
      }
    }

    // Audit log: Successful login
    await withSimpleAuditLog(
      async () => userResponse,
      { id: user.id, email: user.ubcEmail, roles: userRoles.map(r => r.role) },
      "LOGIN_SUCCESS",
      "user_authentication",
      { 
        loginMethod: 'email_or_username',
        rememberMe: !!rememberMe,
        userRoles: userRoles.map(r => r.role),
        sessionId: sessionInfo.sessionId,
        loginTime: sessionInfo.loginTime,
        lastActivity: sessionInfo.lastActivity,
        clientInfo 
      }
    );

    // Return user data and token
    return NextResponse.json(userResponse);
  } catch (error) {
    console.error("Login failed:", error);
    
    // Audit log: System error during login
    try {
      await withSimpleAuditLog(
        async () => ({ error: "System error" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "LOGIN_FAILED_SYSTEM_ERROR",
        "user_authentication",
        { 
          error: error instanceof Error ? error.message : 'Unknown error',
          clientInfo: getClientInfo(req)
        }
      );
    } catch (auditError) {
      console.error("Failed to log audit event:", auditError);
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
