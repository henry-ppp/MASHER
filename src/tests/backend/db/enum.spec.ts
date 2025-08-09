import { expect, it } from "vitest";
import { roles, users } from "@/db/schema";
import { sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "@/db";

it("rejects invalid enum value in roles.role", async () => {
  const [u] = await db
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
    db.insert(roles).values({
      userId: u.id,
      role: sql`'invalid_role'::role`, // not allowed - this value is not in the enum
    }),
  ).rejects.toMatchObject({ cause: { code: "22P02" } });
});
