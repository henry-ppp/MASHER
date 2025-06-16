import { expect, it } from "vitest";
import { users, roles } from "../../db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";

it("deleting a user cascades to roles", async (ctx) => {
  const [u] = await ctx.db
    .insert(users)
    .values({
      ubcEmail: `cas+${Date.now()}@ubc.ca`,
      username: `cas_${Date.now()}`,
      legalFirst: "Cas",
      legalLast: "Cade",
      passwordHash: "z",
    })
    .returning({ id: users.id });

  // add a role
  await ctx.db.insert(roles).values({
    userId: u.id,
    role: "student",
  });

  // delete user
  await ctx.db.delete(users).where(eq(users.id, u.id));

  const remaining = await ctx.db
    .select()
    .from(roles)
    .where(eq(roles.userId, u.id));

  expect(remaining.length).toBe(0);
});
