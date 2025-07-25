// src/lib/auth/login.ts
import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { roles } from "@/db/schema/roles";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";
import { generateToken } from "./jwt";

function sha256(str: string) {
  return createHash("sha256").update(str).digest("hex");
}

export async function loginUser(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const { emailOrUsername, password, rememberMe } = body;

    if (!emailOrUsername || !password) {
      return NextResponse.json(
        { error: "Email/Username and password are required" },
        { status: 400 }
      );
    }

    // Find user by email or username
    let user = await db.query.users.findFirst({
      where: eq(users.ubcEmail, emailOrUsername)
    });

    // If not found by email, try username
    if (!user) {
      user = await db.query.users.findFirst({
        where: eq(users.username, emailOrUsername)
      });
      
      if (!user) {
        return NextResponse.json(
          { error: "Invalid email/username or password" },
          { status: 401 }
        );
      }
    }

    // Verify password
    const [salt, storedHash] = user.passwordHash.split(':');
    const passwordHash = sha256(salt + password);

    if (passwordHash !== storedHash) {
      return NextResponse.json(
        { error: "Invalid email/username or password" },
        { status: 401 }
      );
    }

    // Check if user is verified
    if (!user.isVerified) {
      return NextResponse.json(
        { error: "Please verify your email before logging in" },
        { status: 403 }
      );
    }

    // Check if user is deactivated
    if (user.isDeleted) {
      return NextResponse.json(
        { error: "Your account has been deactivated. Please contact an administrator." },
        { status: 403 }
      );
    }

    // Get user roles
    const userRoles = await db.query.roles.findMany({
      where: eq(roles.userId, user.id)
    });

    console.log('Login - User ID:', user.id);
    console.log('Login - User email:', user.ubcEmail);
    console.log('Login - User roles from DB:', userRoles.map(r => r.role));

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      userId: user.id,
      email: user.ubcEmail,
      username: user.username,
      roles: userRoles.map(r => r.role)
    }, rememberMe);

    const userResponse = {
      user: {
        id: user.id,
        email: user.ubcEmail,
        username: user.username,
        firstName: user.legalFirst,
        lastName: user.legalLast,
        preferredName: user.preferredName,
        avatarUrl: user.avatarUrl,
        roles: userRoles.map(r => r.role)
      },
      token
    };

    console.log('Login - Response being sent to frontend:', JSON.stringify(userResponse, null, 2));

    // Return user data and token
    return NextResponse.json(userResponse);
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
