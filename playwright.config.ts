import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3198";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  use: { baseURL, channel: process.env.BROWSER_CHANNEL || "chrome" },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3198",
    url: baseURL,
    timeout: 60000,
  },
});
