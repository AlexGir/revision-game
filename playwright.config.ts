import { defineConfig, devices } from '@playwright/test';

const PORT = 3300;
const baseURL = `http://localhost:${PORT}`;

/**
 * E2E contre un build de production. Ne jamais lancer cette suite pendant que
 * `pnpm dev` tourne : le `next build` ci-dessous écrase le `.next` du serveur
 * de développement, qui répond alors 500 partout.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // `pnpm build`, pour construire exactement comme la production : même
    // bundler, mêmes options. Lancer `next build` directement reviendrait à
    // tester autre chose que ce qui est déployé.
    command: `pnpm build && pnpm exec next start --port ${PORT}`,
    url: baseURL,
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
    env: {
      // L'image Docker est construite à part par la CI ; la sortie standalone
      // n'apporte rien ici et casse le build sur Windows.
      NEXT_OUTPUT_STANDALONE: 'false',
    },
  },
});
