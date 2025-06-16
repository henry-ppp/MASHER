import { beforeEach, afterEach, afterAll, expect } from "vitest";
import path from "path";
import { config } from "dotenv";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "../../db/schema";

// Load the same .env.test
config({ path: path.resolve(__dirname, "../../../.env.test") });

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
export const db = drizzle(pool, { schema });

beforeEach(async (ctx) => {
  ctx.db = db;
  await pool.query("BEGIN");
});

afterEach(async () => {
  await pool.query("ROLLBACK");
});

afterAll(async () => {
  await pool.end();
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
