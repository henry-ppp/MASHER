import { expect, it } from "vitest";
import { courses } from "@/db/schema";
import { db } from "@/db";

it("fills default values on minimal course insert", async () => {
  const [row] = await db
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
