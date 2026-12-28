import { defineConfig, devices } from '@playwright/test';

// Browser-Tests gegen die gebaute Musterseite, je Theme ein eigener Build (Plan 11, Teststrategie).
const THEMES = [
  { name: 'theme-a', theme: 'a', port: 4331 },
  { name: 'theme-b', theme: 'b', port: 4332 },
];

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? 'github' : 'list',
  webServer: THEMES.map(({ name, theme, port }) => ({
    command: `pnpm build && pnpm preview --host 127.0.0.1 --port ${port} --ignore-lock`,
    url: `http://127.0.0.1:${port}/`,
    env: { DEMO_THEME: theme, DEMO_OUT_DIR: `./dist-${name}` },
    reuseExistingServer: false,
    timeout: 120_000,
  })),
  projects: THEMES.map(({ name, port }) => ({
    name,
    use: { ...devices['Desktop Chrome'], baseURL: `http://127.0.0.1:${port}` },
  })),
});
