import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";
const path = require("path");

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Debug: Log the environment variables
console.log('DB_PORT from env:', process.env.DB_PORT);
console.log('Full env:', process.env);

export default defineConfig({
  schema: "./schema/**/*.{ts,js}",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT) ?? 55432,
    user: process.env.DB_USER ?? "postgres",
    password: process.env.DB_PASSWORD ?? "postgres",
    database: process.env.DB_NAME ?? "mydb",
    ssl: false,
  },
  strict: true,
  verbose: true,
});
