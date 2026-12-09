import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e-live",
  use: { baseURL: process.env.LIVE_BASE_URL ?? "https://blockchains.click" },
  projects: [{ name: "live", use: { ...devices["Desktop Chrome"] } }],
  retries: 1,
  reporter: "list",
  timeout: 60_000,
});
