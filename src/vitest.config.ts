import { defineConfig } from "vitest/config";
import path from "path";
import { config as loadEnv } from "dotenv";

// Load the test env from one level up (repo root)
loadEnv({ path: path.resolve(__dirname, "../.env.test") });

export default defineConfig({
  root: path.resolve(__dirname),
  test: {
    globalSetup: path.resolve(__dirname, "tests/setup/globalSetup.ts"),

    setupFiles: path.resolve(__dirname, "tests/setup/dbTestEnv.ts"),
  },
});
