import { NextResponse } from "next/server";
import { storeOTP, incrementAttempts } from "@/lib/redis";
import { sendOTPEmail } from "@/lib/email";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { eq } from "drizzle-orm";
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

const MAX_ATTEMPTS = 3; // Maximum number of OTP requests within the time window

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log("Received request body:", body);
    const clientInfo = getClientInfo(request);

    const { email, isVerification = false } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Validate UBC email
    if (!email.endsWith("@ubc.ca")) {
      return NextResponse.json(
        { error: "Only UBC email addresses are allowed" },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.ubcEmail, email)
    });

    // If this is not a verification request and user exists, return error
    if (!isVerification && existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 400 }
      );
    }

    // If this is a verification request and user doesn't exist, return error
    if (isVerification && !existingUser) {
      return NextResponse.json(
        { error: "No account found with this email" },
        { status: 404 }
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

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP in Redis
    await storeOTP(email, otp);
    
    // Send OTP via email
    await sendOTPEmail(email, otp);

    // For development, also log the OTP
    console.log(`OTP for ${email}: ${otp}`);

    // Audit log: OTP sent successfully
    await withSimpleAuditLog(
      async () => ({ success: true }),
      { id: existingUser?.id || 'anonymous', email: email, roles: ['user'] },
      "OTP_SENT",
      "otp_verification",
      { 
        isVerification,
        userExists: !!existingUser,
        clientInfo 
      }
    );

    return NextResponse.json({ 
      message: "OTP sent successfully"
    });
  } catch (error) {
    console.error("Error in send-otp:", error);
    
    // Audit log: OTP send failed
    try {
      await withSimpleAuditLog(
        async () => ({ error: "Failed to send OTP" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "OTP_FAILED",
        "otp_verification",
        { 
          error: error instanceof Error ? error.message : 'Unknown error',
          clientInfo: getClientInfo(request)
        }
      );
    } catch (auditError) {
      console.error("Failed to log audit event:", auditError);
    }
    
    return NextResponse.json(
      { error: "Failed to send OTP" },
      { status: 500 }
    );
  }
} 