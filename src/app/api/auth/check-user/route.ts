import { NextResponse } from "next/server";
import { db } from "../../../../db/index";
import { users } from "../../../../db/schema/users";
import { eq } from "drizzle-orm";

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

    // Check if user exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.ubcEmail, email)
    });

    return NextResponse.json({ 
      exists: !!existingUser
    });
  } catch (error) {
    console.error("Error in check-user:", error);
    return NextResponse.json(
      { error: "Failed to check user existence" },
      { status: 500 }
    );
  }
} 