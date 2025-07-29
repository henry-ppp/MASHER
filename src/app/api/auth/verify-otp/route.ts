import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { eq } from "drizzle-orm";
import { getOTP, deleteOTP, incrementAttempts } from "@/lib/redis";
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

const MAX_ATTEMPTS = 3; // Maximum number of verification attempts within the time window

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, otp } = body;
    const clientInfo = getClientInfo(req);

    if (!email || !otp) {
      return NextResponse.json(
        { error: "Email and OTP are required" },
        { status: 400 }
      );
    }

    // Check rate limiting
    const attempts = await incrementAttempts(email);
    if (attempts > MAX_ATTEMPTS) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429 }
      );
    }

    // Get stored OTP from Redis
    const storedOTP = await getOTP(email);

    if (!storedOTP) {
      // Audit log: OTP expired
      await withSimpleAuditLog(
        async () => ({ error: "OTP expired or not found" }),
        { id: 'anonymous', email: email, roles: ['anonymous'] },
        "OTP_EXPIRED",
        "otp_verification",
        { 
          providedOTP: otp,
          clientInfo 
        }
      );

      return NextResponse.json(
        { error: "OTP expired or not found" },
        { status: 400 }
      );
    }

    // Verify OTP
    if (otp !== storedOTP) {
      console.log("Invalid OTP attempt:", { email, providedOTP: otp, storedOTP });
      
      // Audit log: OTP failed (invalid)
      await withSimpleAuditLog(
        async () => ({ error: "Invalid OTP" }),
        { id: 'anonymous', email: email, roles: ['anonymous'] },
        "OTP_FAILED",
        "otp_verification",
        { 
          providedOTP: otp,
          storedOTP: storedOTP,
          clientInfo 
        }
      );

      return NextResponse.json(
        { error: "Invalid OTP" },
        { status: 400 }
      );
    }

    // Delete OTP from Redis
    await deleteOTP(email);

    // Check if user is deactivated
    const user = await db.query.users.findFirst({
      where: eq(users.ubcEmail, email)
    });

    if (user?.isDeleted) {
      return NextResponse.json(
        { error: "Your account has been deactivated. Please contact an administrator." },
        { status: 403 }
      );
    }

    // Update user's isVerified status
    await db.update(users)
      .set({ isVerified: true })
      .where(eq(users.ubcEmail, email));

    // Audit log: OTP verified successfully
    await withSimpleAuditLog(
      async () => ({ success: true }),
      { id: user?.id || 'anonymous', email: email, roles: ['user'] },
      "OTP_VERIFIED",
      "otp_verification",
      { 
        userVerified: true,
        clientInfo 
      }
    );

    return NextResponse.json({ message: "Email verified successfully" });
  } catch (error) {
    console.error("OTP verification failed:", error);
    
    // Audit log: OTP verification system error
    try {
      await withSimpleAuditLog(
        async () => ({ error: "Internal server error" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "OTP_FAILED",
        "otp_verification",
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