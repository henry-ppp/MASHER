import { NextResponse } from "next/server";
import { storeOTP, incrementAttempts } from "@/lib/redis";
import { sendOTPEmail } from "@/lib/email";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { eq } from "drizzle-orm";

const MAX_ATTEMPTS = 3; // Maximum number of OTP requests within the time window

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log("Received request body:", body);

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

    return NextResponse.json({ 
      message: "OTP sent successfully"
    });
  } catch (error) {
    console.error("Error in send-otp:", error);
    return NextResponse.json(
      { error: "Failed to send OTP" },
      { status: 500 }
    );
  }
} 