import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";
import { storeOTP } from "@/lib/redis";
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

// Hash function for the reset token
const sha256 = (text: string) => {
  return createHash('sha256').update(text).digest('hex');
};

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    const clientInfo = getClientInfo(request);

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await db.query.users.findFirst({
      where: eq(users.ubcEmail, email),
    });

    if (!user) {
      // Return success even if user doesn't exist to prevent email enumeration
      return NextResponse.json(
        { message: "If an account exists with this email, you will receive password reset instructions" },
        { status: 200 }
      );
    }

    // Check if user is deactivated
    if (user.isDeleted) {
      return NextResponse.json(
        { error: "Your account has been deactivated. Please contact an administrator." },
        { status: 403 }
      );
    }

    // Generate a random reset token
    const resetToken = sha256(Math.random().toString(36).substring(2, 15));
    
    // Store the reset token in Redis with 24 hour expiration
    await storeOTP(email, resetToken);

    // Audit log: Password reset OTP sent
    await withSimpleAuditLog(
      async () => ({ success: true }),
      { id: user?.id || 'anonymous', email: email, roles: ['user'] },
      "OTP_SENT",
      "password_reset",
      { 
        isPasswordReset: true,
        userExists: !!user,
        clientInfo 
      }
    );

    // In development mode, return the reset token
    if (process.env.NODE_ENV === 'development') {
      return NextResponse.json(
        { 
          message: "If an account exists with this email, you will receive password reset instructions",
          resetToken 
        },
        { status: 200 }
      );
    }

    // In production, send email with reset link
    // TODO: Implement email sending in production
    return NextResponse.json(
      { message: "If an account exists with this email, you will receive password reset instructions" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in forgot password:", error);
    
    // Audit log: Password reset OTP failed
    try {
      await withSimpleAuditLog(
        async () => ({ error: "Failed to process password reset request" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "OTP_FAILED",
        "password_reset",
        { 
          error: error instanceof Error ? error.message : 'Unknown error',
          clientInfo: getClientInfo(request)
        }
      );
    } catch (auditError) {
      console.error("Failed to log audit event:", auditError);
    }
    
    return NextResponse.json(
      { error: "Failed to process password reset request" },
      { status: 500 }
    );
  }
} 