import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";
import { storeOTP } from "@/lib/redis";

// Hash function for the reset token
const sha256 = (text: string) => {
  return createHash('sha256').update(text).digest('hex');
};

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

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
    return NextResponse.json(
      { error: "Failed to process password reset request" },
      { status: 500 }
    );
  }
} 