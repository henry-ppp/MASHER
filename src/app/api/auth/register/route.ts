// app/app/api/signup/route.ts
import { NextResponse } from "next/server";
import { db } from "../../../../db/db";
import { users } from "../../../../db/schema";
import { randomBytes, createHash } from "crypto";
import { eq } from "drizzle-orm";

function sha256(str: string) {
  return createHash("sha256").update(str).digest("hex");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // does the user already exist?
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.ubcEmail, body.email)); // or whatever column you’re using

    console.log("duplicate check result →", existing);
    if (existing.length) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 },
      );
    }

    // create salted SHA-256 hash
    const salt = randomBytes(16).toString("hex");
    const passwordHash = sha256(salt + body.password);

    // INSERT … RETURNING everything
    const [row] = await db
      .insert(users)
      .values({
        ubcEmail: body.email,
        username: body.username,
        legalFirst: body.first,
        legalLast: body.last,
        passwordHash: `${salt}:${passwordHash}`,
      })
      .returning(); // row now contains camel-case keys
    console.log("inserted →", row); // ← proves which DB we hit

    console.log("Inserted user row →", row); // prints to server log
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Sign-up failed:", err);
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}
