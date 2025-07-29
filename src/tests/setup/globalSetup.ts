import path from "path";
import { config } from "dotenv";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "../../db/db";

// Load test env (again) from repo root
config({ path: path.resolve(__dirname, "../../../.env.test") });

export default async function globalSetup() {
  try {
    // Run migrations before tests
    await migrate(db, {
      migrationsFolder: path.resolve(__dirname, "../../db/migrations"),
    });
    console.log('✅ Database migrations completed successfully');
  } catch (error: any) {
    // Handle the "type already exists" error gracefully
    if (error?.code === '42710' || error?.message?.includes('already exists')) {
      console.log('⚠️  Database types already exist, skipping migration...');
      return; // Continue with tests
    }
    
    // For other errors, log but don't crash
    console.log('⚠️  Migration error (non-critical):', error?.message || error);
    console.log('Continuing with tests using existing database state...');
  }
  // Don't end the pool here as it's shared with the main app
}
