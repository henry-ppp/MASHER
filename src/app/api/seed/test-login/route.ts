import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { roles } from "@/db/schema/roles";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";

function sha256(str: string) {
  return createHash("sha256").update(str).digest("hex");
}

export async function GET() {
  try {
    // Find admin user
    const adminUser = await db.query.users.findFirst({
      where: eq(users.ubcEmail, "admin@ubc.ca")
    });

    if (!adminUser) {
      return NextResponse.json({ 
        error: "Admin user not found",
        usersInDB: await db.select().from(users)
      });
    }

    // Get user roles
    const userRoles = await db.query.roles.findMany({
      where: eq(roles.userId, adminUser.id)
    });

    // Test password verification
    const [salt, storedHash] = adminUser.passwordHash.split(':');
    const testPasswordHash = sha256(salt + "password123");

    return NextResponse.json({
      user: {
        id: adminUser.id,
        email: adminUser.ubcEmail,
        username: adminUser.username,
        isVerified: adminUser.isVerified,
        passwordHash: adminUser.passwordHash,
        passwordHashLength: adminUser.passwordHash?.length
      },
      roles: userRoles,
      passwordTest: {
        salt: salt?.substring(0, 8) + '...',
        storedHash: storedHash?.substring(0, 8) + '...',
        testHash: testPasswordHash?.substring(0, 8) + '...',
        matches: testPasswordHash === storedHash,
        fullTestHash: testPasswordHash,
        fullStoredHash: storedHash
      },
      totalUsers: await db.select().from(users).then(users => users.length),
      totalRoles: await db.select().from(roles).then(roles => roles.length)
    });

  } catch (error) {
    console.error("Test login error:", error);
    return NextResponse.json({ 
      error: "Test failed", 
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
} 