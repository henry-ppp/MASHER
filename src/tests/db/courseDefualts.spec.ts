import { expect, it } from "vitest";
import { courses } from "../../db/schema";

it("fills default values on minimal course insert", async (ctx) => {
  const [row] = await ctx.db
    .insert(courses)
    .values({
      subject: "CPSC",
      number: "110",
      title: `Intro ${Date.now()}`,
    })
    .returning();

  expect(row.description).toBeNull(); // nullable
  expect(row.id).toBeTruthy(); // uuid generated
});
