import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { eq } from "drizzle-orm";
import { getOTP, deleteOTP, incrementAttempts } from "@/lib/redis";

const MAX_ATTEMPTS = 3; // Maximum number of verification attempts within the time window

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, otp } = body;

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
      return NextResponse.json(
        { error: "OTP expired or not found" },
        { status: 400 }
      );
    }

    // Verify OTP
    if (otp !== storedOTP) {
      console.log("Invalid OTP attempt:", { email, providedOTP: otp, storedOTP });
      return NextResponse.json(
        { error: "Invalid OTP" },
        { status: 400 }
      );
    }

    // Delete OTP from Redis
    await deleteOTP(email);

    // Update user's isVerified status
    await db.update(users)
      .set({ isVerified: true })
      .where(eq(users.ubcEmail, email));

    return NextResponse.json({ message: "Email verified successfully" });
  } catch (error) {
    console.error("OTP verification failed:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 