import path from "path";
import { config } from "dotenv";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "../../db/db";

// Load test env (again) from repo root
config({ path: path.resolve(__dirname, "../../../.env.test") });

export default async function globalSetup() {
  // Run migrations before tests
  await migrate(db, {
    migrationsFolder: path.resolve(__dirname, "../../db/migrations"),
  });
  // Don't end the pool here as it's shared with the main app
}
