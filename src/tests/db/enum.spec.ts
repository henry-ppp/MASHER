import { expect, it } from "vitest";
import { roles, users } from "../../db/schema";
import { sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";

it("rejects invalid enum value in roles.role", async (ctx) => {
  const [u] = await ctx.db
    .insert(users)
    .values({
      ubcEmail: `enum+${Date.now()}@ubc.ca`,
      username: `enum_${Date.now()}`,
      legalFirst: "Enum",
      legalLast: "User",
      passwordHash: "z",
    })
    .returning({ id: users.id });

  await expect(
    ctx.db.insert(roles).values({
      userId: u.id,
      role: sql`'super_admin'::role`, // not allowed
    }),
  ).rejects.toMatchObject({ cause: { code: "22P02" } });
});
