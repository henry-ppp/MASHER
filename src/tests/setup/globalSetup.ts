import path from "path";
import { config } from "dotenv";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { sql } from "drizzle-orm";
import * as schema from "../../db/schema";

// Load test env (again) from repo root
config({ path: path.resolve(__dirname, "../../../.env.test") });

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
const db = drizzle(pool, { schema });

export default async function globalSetup() {
  // 1) Nuke everything in public (tables, enums, types…)
  await db.execute(sql
    `DROP SCHEMA IF EXISTS public CASCADE;
    CREATE SCHEMA public;`
  );

  // 2) Drop Drizzle's own schema if you were using one
  await db.execute(sql`DROP SCHEMA IF EXISTS drizzle CASCADE;`);

  // 3) Re-apply all migrations from a clean slate
  await migrate(db, {
    migrationsFolder: path.resolve(__dirname, "../../db/migrations"),
  });

  // 4) Tear down connection
  await pool.end();
}