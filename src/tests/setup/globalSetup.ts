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
  // Drop Drizzle schema + your enums before migrating
  await db.execute(sql`DROP SCHEMA IF EXISTS drizzle CASCADE;`);
  await db.execute(sql`DROP TYPE IF EXISTS alloc_status CASCADE;`);
  await db.execute(sql`DROP TYPE IF EXISTS app_status CASCADE;`);
  await db.execute(sql`DROP TYPE IF EXISTS feedback_scale CASCADE;`);
  // …repeat for each enum type

  // Run all migrations once
  await migrate(db, {
    migrationsFolder: path.resolve(__dirname, "../../db/migrations"),
  });
  await pool.end();
}
