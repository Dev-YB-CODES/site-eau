import { defineConfig } from "@playwright/test";

process.loadEnvFile(".env.local");

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45_000,
  workers: 1,
  use: { baseURL: process.env.SITE_URL, locale: "pt-BR", actionTimeout: 8_000, channel: process.env.E2E_NAVEGADOR ?? "msedge" },
  webServer: {
    command: `npm run build && npm run start -- -p ${new URL(process.env.SITE_URL!).port || 3000}`,
    url: process.env.SITE_URL,
    // Troca o Google por respostas fictícias (tests/e2e/google-falso.mjs).
    env: { NODE_OPTIONS: "--import ./tests/e2e/google-falso.mjs" },
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
