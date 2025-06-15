import { describe, it, expect, vi } from "vitest";
import { POST as registerHandler } from "@app/api/auth/register/route";
import { db } from "@/app/db";

vi.mock("@/lib/email", () => ({
  sendVerificationEmail: vi.fn(),
}));

describe("POST /api/auth/register", () => {
  it("should create a new user and send verification email", async () => {
    const mockReq = new Request("http://localhost/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "Password123!",
        name: "Test User"
      })
    });

    const res = await registerHandler(mockReq);
    const text = await res.text();

    expect(res.status).toBe(200);
    expect(text).toContain("Check your email");
  });

  it("should reject duplicate registration", async () => {
    // First insert
    await db.insert(users).values({
      UserEmail: "dupe@example.com",
      UserPasswordHash: "hashed",
      UserFirstName: "Dupe",
      IsVerified: false
    });

    const dupeReq = new Request("http://localhost/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email: "dupe@example.com",
        password: "123",
        name: "Test"
      }),
    });

    const res = await registerHandler(dupeReq);
    expect(res.status).toBe(400);
  });
});
