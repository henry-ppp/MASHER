import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./schema/**/*.{ts,js}",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT) || 5543,
    user: process.env.DB_USER ?? "postgres",
    password: process.env.DB_PASSWORD ?? "postgres",
    database: process.env.DB_NAME ?? "mydb",
    ssl: false,
  },
  strict: true,
  verbose: true,
});
