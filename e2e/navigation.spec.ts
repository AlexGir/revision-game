import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Parcours de fumée de la phase 2 : le catalogue s'affiche et un sujet
 * s'ouvre. Les parcours de session (question, correction, fin) seront
 * couverts quand les écrans existeront.
 */

/**
 * Clique un lien jusqu'à ce que la navigation ait lieu.
 *
 * L'accueil est rendu côté serveur puis hydraté, et il porte dix cartes dont
 * chacune lit la progression dans IndexedDB. Sous charge, un clic arrivé
 * pendant l'hydratation est parfois perdu : la page est visible, pas encore
 * réactive. C'est le comportement de l'application, documenté dans le sujet
 * « Rendu web », et le test l'absorbe au lieu de le masquer par une attente
 * fixe qui finirait par ne plus suffire.
 */
async function clickUntilUrl(page: Page, link: Locator, url: RegExp) {
  await expect(async () => {
    await link.click();
    await expect(page).toHaveURL(url, { timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
}

test("l'accueil liste les sujets par catégorie", async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // `exact` est nécessaire : un sujet s'appelle « Développement assisté par
  // IA », et un titre de catégorie n'a pas à être deviné par sous-chaîne.
  await expect(page.getByRole('heading', { name: 'Développement', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Langues', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /JavaScript/ })).toBeVisible();
});

test('un sujet ouvre sa page et montre ses chapitres', async ({ page }) => {
  await page.goto('/');
  await clickUntilUrl(
    page,
    page.getByRole('link', { name: /JavaScript/ }),
    /\/sujets\/javascript$/,
  );

  await expect(page.getByRole('heading', { level: 1, name: 'JavaScript' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Fondamentaux' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Promesses et asynchrone' })).toBeVisible();
});

test('la relecture montre les bonnes réponses du sujet', async ({ page }) => {
  await page.goto('/');
  await clickUntilUrl(
    page,
    page.getByRole('link', { name: 'Relire les contenus' }),
    /\/relecture$/,
  );
  await clickUntilUrl(
    page,
    page.getByRole('link', { name: /^JavaScript/ }),
    /\/relecture\/javascript$/,
  );

  // Une fiche de relecture montre l'identifiant, la bonne réponse, et garde
  // la correction repliée : c'est tout ce que la page promet.
  await expect(page.getByText('js.basics.001')).toBeVisible();
  await expect(page.getByText('Bonne réponse').first()).toBeVisible();
  await expect(page.getByText('Correction').first()).toBeVisible();
});

test('une route inconnue rend la page 404', async ({ page }) => {
  const response = await page.goto('/sujets/klingon');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText("n'existe pas");
});

test("le manifeste et ses icônes sont servis, donc l'application est installable", async ({
  page,
  request,
}) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBeTruthy();

  const manifest: unknown = await (await request.get(href!)).json();
  const data = manifest as { display?: string; icons?: { src: string }[] };
  expect(data.display).toBe('standalone');
  expect(data.icons?.length).toBeGreaterThan(0);

  for (const icon of data.icons ?? []) {
    expect((await request.get(icon.src)).status(), icon.src).toBe(200);
  }
  expect((await request.get('/icons/apple-touch-icon.png')).status()).toBe(200);
});

test('le thème sombre se mémorise', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /thème/ }).click();

  const stored = await page.evaluate(() => localStorage.getItem('theme'));
  expect(stored).toMatch(/^(light|dark)$/);
});
