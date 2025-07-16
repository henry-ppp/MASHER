import { it, expect } from "vitest";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { db } from "@/db/db";

it("persists every users column", async () => {
  const now = new Date();
  const email = `all+${Date.now()}@ubc.ca`;

  const [inserted] = await db
    .insert(users)
    .values({
      ubcEmail: email,
      username: `all_${Date.now()}`,
      legalFirst: "Full",
      legalLast: "Coverage",
      preferredName: "Cov",
      passwordHash: "pw",
      phone: "123-456-7890",
      avatarUrl: "https://example.com/a.png",
      isVerified: true,
      isDeleted: false,
    })
    .returning();

  const [fetched] = await db
    .select()
    .from(users)
    .where(eq(users.id, inserted.id));

  expect(fetched).toEqual(
    expect.objectContaining({
      ubcEmail: email,
      username: inserted.username,
      legalFirst: "Full",
      legalLast: "Coverage",
      preferredName: "Cov",
      phone: "123-456-7890",
      avatarUrl: "https://example.com/a.png",
      isVerified: true,
      isDeleted: false,
    }),
  );

  // timestamps within ~1 s of `now`
  expect(+new Date(fetched.createdAt)).toBeCloseTo(+now, -3);
  expect(+new Date(fetched.updatedAt)).toBeCloseTo(+now, -3);
});
