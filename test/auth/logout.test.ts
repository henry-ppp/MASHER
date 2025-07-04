import { describe, it, expect } from "vitest";
import { POST as logoutHandler } from "@/app/api/auth/logout/route";

describe("POST /api/auth/logout", () => {
  it("should clear the auth token cookie", async () => {
    const req = new Request("http://localhost/api/auth/logout", {
      method: "POST",
    });

    const res = await logoutHandler(req);
    const cookie = res.headers.get("Set-Cookie");
    expect(cookie).toMatch(/authToken=;/); // should expire immediately
    expect(res.status).toBe(200);
  });
});
