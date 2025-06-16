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
  // Run migrations before tests
  await migrate(db, {
    migrationsFolder: path.resolve(__dirname, "../../db/migrations"),
  });
  await pool.end();
}