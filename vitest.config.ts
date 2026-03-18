import { defineConfig } from "vitest/config";

const isCI = !!process.env.CI;

export default defineConfig({
  test: {
    exclude: [
      "dist/**",
      "node_modules/**",
      ...(isCI ? ["src/tests/**"] : []),
    ],
  },
});
