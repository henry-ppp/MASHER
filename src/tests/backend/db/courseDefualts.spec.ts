import { expect, it } from "vitest";
import { courses } from "@/db/schema";
import { db } from "@/db/db";

it("fills default values on minimal course insert", async () => {
  const uniqueId = Math.floor(Math.random() * 9999);
  const [row] = await db
    .insert(courses)
    .values({
      subject: `CPSC${uniqueId}`,
      number: `${uniqueId}`,
      title: `Intro ${uniqueId}`,
    })
    .returning();

  expect(row.description).toBeNull(); // nullable
  expect(row.id).toBeTruthy(); // uuid generated
});
