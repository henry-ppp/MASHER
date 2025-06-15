import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./schema.ts",
  out: "./migrations",
  dbCredentials: {
    host: process.env.DB_HOST || "localhost", // 'db' is the service name in Docker
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: process.env.DB_NAME || "mydb",
    port: Number(process.env.DB_PORT) || 55432,
    ssl: false,
  },
  dialect: "postgresql", // ✅ This is REQUIRED now
});
