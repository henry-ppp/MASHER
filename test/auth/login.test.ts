import { describe, it, expect, vi, beforeAll } from "vitest";
import { POST as loginHandler } from "@/app/api/auth/login/route";
import { db } from "@/lib/db";
import bcrypt from "bcrypt";

const mockUser = {
  email: "loginuser@example.com",
  password: "TestPassword123",
  hashed: "", // Will hold bcrypt hash
  id: "",
};

beforeAll(async () => {
  mockUser.hashed = await bcrypt.hash(mockUser.password, 10);
  const [inserted] = await db.insert(users).values({
    UserEmail: mockUser.email,
    UserPasswordHash: mockUser.hashed,
    UserFirstName: "Test",
    IsVerified: true,
  }).returning();

  mockUser.id = inserted.UserID;
});

describe("POST /api/auth/login", () => {
  it("should log in a verified user and set a cookie", async () => {
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: mockUser.email,
        password: mockUser.password,
      }),
    });

    const res = await loginHandler(req);
    expect(res.status).toBe(200);
    const cookie = res.headers.get("Set-Cookie");
    expect(cookie).toMatch(/authToken=/);
  });

  it("should reject unverified users", async () => {
    const unverified = await db.insert(users).values({
      UserEmail: "unverified@example.com",
      UserPasswordHash: mockUser.hashed,
      UserFirstName: "Unverified",
      IsVerified: false,
    }).returning();

    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "unverified@example.com",
        password: mockUser.password,
      }),
    });

    const res = await loginHandler(req);
    expect(res.status).toBe(401);
  });

  it("should reject invalid credentials", async () => {
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "wrong@example.com",
        password: "wrongpassword",
      }),
    });

    const res = await loginHandler(req);
    expect(res.status).toBe(401);
  });
});
