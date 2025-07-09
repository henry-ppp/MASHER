import { beforeEach, afterEach, afterAll, expect } from "vitest";
import path from "path";
import { config } from "dotenv";
import { db, pool } from "../../db/db";
import * as schema from "../../db/schema";

// Load the same .env.test
config({ path: path.resolve(__dirname, "../../../.env.test") });

// Use the same db instance and pool from db.ts to avoid multiple pools
export { db };

beforeEach(async () => {
  await pool.query("BEGIN");
});

afterEach(async () => {
  await pool.query("ROLLBACK");
});

afterAll(async () => {
  // Don't end the pool here as it's shared with the main app
  // The pool will be ended when the app shuts down
});

// Extend expect if needed
expect.extend({
  toMatchDrizzleRow(received: any, match: Record<string, any>) {
    const pass = Object.entries(match).every(([k, v]) => received[k] === v);
    return {
      pass,
      message: () =>
        `expected row to match ${JSON.stringify(match)}; got ${JSON.stringify(received)}`,
    };
  },
});
