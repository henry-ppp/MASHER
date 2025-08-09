import { NextResponse } from "next/server";
import { getOTP } from "@/lib/redis";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Only allow in development
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.json(
        { error: "This endpoint is only available in development mode" },
        { status: 403 }
      );
    }

    const otp = await getOTP(email);
    if (!otp) {
      return NextResponse.json(
        { error: "No OTP found for this email. Please request a new OTP." },
        { status: 404 }
      );
    }

    // Log the OTP for debugging
    console.log(`Dev OTP for ${email}: ${otp}`);

    return NextResponse.json({ otp });
  } catch (error) {
    console.error("Error in dev-otp:", error);
    return NextResponse.json(
      { error: "Failed to get OTP" },
      { status: 500 }
    );
  }
} 