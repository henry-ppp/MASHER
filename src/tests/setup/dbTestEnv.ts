import { beforeAll, beforeEach, afterEach, afterAll, expect } from "vitest";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "../../db/schema";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import path from "node:path";

const {
  DB_HOST = "localhost",
  DB_PORT = "5543",
  POSTGRES_USER = "postgres",
  POSTGRES_PASSWORD = "postgres",
  POSTGRES_DB = "mydb_test", // dedicate a test DB
} = process.env;

const pool = new Pool({
  connectionString: `postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${DB_HOST}:${DB_PORT}/${POSTGRES_DB}`,
});
export const db = drizzle(pool, { schema });

// make Drizzle available via test context
declare module "vitest" {
  export interface TestContext {
    db: typeof db;
  }
}

let migrated = false;
beforeAll(async () => {
  if (!migrated) {
    await migrate(db, {
      migrationsFolder: path.resolve(__dirname, "../../db/migrations"),
    });
    migrated = true;
  }
});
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

expect.extend({
  toMatchDrizzleRow(received: unknown, match: Record<string, unknown>) {
    const pass = Object.entries(match).every(
      ([k, v]) => (received as any)[k] === v,
    );
    return {
      pass,
      message: () =>
        `expected row to match ${JSON.stringify(match)}; got ${JSON.stringify(
          received,
        )}`,
    };
  },
});
