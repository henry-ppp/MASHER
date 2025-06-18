import { NextResponse } from "next/server";
import { db } from "@/db/db";
import { users } from "@/db/schema";
import { randomBytes, createHash } from "crypto";
import { eq } from "drizzle-orm";

function sha256(str: string) {
  return createHash("sha256").update(str).digest("hex");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log("Received signup request:", body); // Debug log

    // Check if user already exists
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.ubcEmail, body.email));

    if (existing.length) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    // Create salted SHA-256 hash
    const salt = randomBytes(16).toString("hex");
    const passwordHash = sha256(salt + body.password);

    // Insert new user
    const [user] = await db
      .insert(users)
      .values({
        ubcEmail: body.email,
        username: body.username,
        legalFirst: body.first,
        legalLast: body.last,
        passwordHash: `${salt}:${passwordHash}`,
        isVerified: true, // Since we've verified their email
      })
      .returning();

    console.log("Created user:", user); // Debug log

    return NextResponse.json({ 
      message: "Account created successfully",
      user: {
        email: user.ubcEmail,
        username: user.username,
        firstName: user.legalFirst,
        lastName: user.legalLast,
      }
    });
  } catch (error) {
    console.error("Error in signup:", error); // Debug log
    return NextResponse.json(
      { error: "Failed to create account", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
} 