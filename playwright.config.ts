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
  /**
   * Un seul `next start` sert tous les travailleurs : au-delà de quelques-uns,
   * ils se disputent le même processus et la même machine, et des `goto`
   * commencent à dépasser leur délai. Mesuré sur cette machine : onze
   * travailleurs (le défaut, la moitié des cœurs) font échouer la moitié de la
   * suite, quatre la passent en 1 min 20. En CI, les runners ont peu de cœurs,
   * donc le défaut y est déjà bas et on le laisse décider.
   */
  workers: process.env.CI ? undefined : 4,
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
