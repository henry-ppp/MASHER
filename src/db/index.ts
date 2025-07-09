import "dotenv/config";
import { db, pool } from "./db";
import * as schema from "./schema";

// Re-export the db instance and pool from db.ts to avoid multiple pools
export { db, pool };

// Export schema for use in other files
export { schema };
