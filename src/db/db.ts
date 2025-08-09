import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL ??
  `postgresql://${process.env.DB_USER ?? "postgres"}:` +
    `${process.env.DB_PASSWORD ?? "postgres"}@` +
    `${process.env.DB_HOST ?? "localhost"}:` +
    `${process.env.DB_PORT ?? "5432"}/` +
    `${process.env.DB_NAME ?? "mydb"}`;
export const pool = new Pool({
  connectionString,
  min: 0,
  max: 10,
});
export const db = drizzle(pool, {
  schema,
  logger: process.env.NODE_ENV !== "production",
});
export async function closeDb() {
  await pool.end();
}
