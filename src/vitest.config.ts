import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";
import { config as loadEnv } from "dotenv";

// Load the test env from one level up (repo root)
loadEnv({ path: path.resolve(__dirname, "../.env.test") });

export default defineConfig({
  plugins: [react()],
  root: path.resolve(__dirname),
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: [
      path.resolve(__dirname, "tests/setup/setup.ts"),
    ],
    globalSetup: path.resolve(__dirname, "tests/setup/globalSetup.ts"),
    // Enable coverage collection
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: [
        "node_modules/",
        "src/test/",
        "**/*.d.ts",
        "**/*.config.*",
        "**/coverage/**",
      ],
    },
    // Include test files
    include: [
      "src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}",
      "tests/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}",
    ],
    // Exclude files
    exclude: ["node_modules", "dist", ".next", "coverage"],
    // Test timeout
    testTimeout: 10000,
    // Mock options
    mockReset: true,
    clearMocks: true,
    restoreMocks: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname),
      "@/lib": path.resolve(__dirname, "lib"),
      "@/components": path.resolve(__dirname, "components"),
      "@/utils": path.resolve(__dirname, "utils"),
      "@/types": path.resolve(__dirname, "types"),
      "@/test": path.resolve(__dirname, "test"),
    },
  },
  // Esbuild options for faster compilation
  esbuild: {
    target: "node18",
  },
});
