import { expect, it } from "vitest";
import { users } from "../../db/schema";
import { eq } from "drizzle-orm";

// helper to generate unique strings
const ts = () => Date.now().toString();

it("inserts and fetches a user", async (ctx) => {
  const email = `test+${ts()}@ubc.ca`;

  const [row] = await ctx.db
    .insert(users)
    .values({
      ubcEmail: email,
      username: `user_${ts()}`,
      legalFirst: "Vi",
      legalLast: "Test",
      passwordHash: "dummy",
    })
    .returning({ id: users.id });

  const [saved] = await ctx.db.select().from(users).where(eq(users.id, row.id));

  expect(saved?.ubcEmail).toBe(email);
});

it("rejects duplicate email", async (ctx) => {
  const email = `dupe+${Date.now()}@ubc.ca`;

  await ctx.db.insert(users).values({
    ubcEmail: email,
    username: `uniq_${Date.now()}`,
    legalFirst: "One",
    legalLast: "Dup",
    passwordHash: "x",
  });

  await expect(
    ctx.db.insert(users).values({
      ubcEmail: email,
      username: `uniq_${Date.now()}`,
      legalFirst: "Two",
      legalLast: "Dup",
      passwordHash: "y",
    }),
  ).rejects.toMatchObject({ cause: { code: "23505" } });
});
