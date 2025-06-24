import { describe, it, expect } from "vitest";
import jwt from "jsonwebtoken";
import { POST as verifyHandler } from "@/app/api/auth/verify/route";
import { db } from "@/lib/db";

describe("POST /api/auth/verify", () => {
  it("should verify a user with valid token", async () => {
    const inserted = await db.insert(users).values({
      UserEmail: "verifiable@example.com",
      UserPasswordHash: "hashed",
      UserFirstName: "To Verify",
      IsVerified: false
    }).returning();

    const token = jwt.sign({ id: inserted[0].UserID }, process.env.JWT_SECRET!, {
      expiresIn: "1h"
    });

    const req = new Request("http://localhost/api/auth/verify", {
      method: "POST",
      body: JSON.stringify({ token }),
    });

    const res = await verifyHandler(req);
    expect(res.status).toBe(200);
  });

  it("should reject invalid or expired tokens", async () => {
    const req = new Request("http://localhost/api/auth/verify", {
      method: "POST",
      body: JSON.stringify({ token: "invalid.token.here" }),
    });

    const res = await verifyHandler(req);
    expect(res.status).toBe(400);
  });
});
