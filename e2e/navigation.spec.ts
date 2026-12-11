import { expect, test } from '@playwright/test';

/**
 * Parcours de fumée de la phase 2 : le catalogue s'affiche et un sujet
 * s'ouvre. Les parcours de session (question, correction, fin) seront
 * couverts quand les écrans existeront.
 */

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
  await page.getByRole('link', { name: /JavaScript/ }).click();

  await expect(page).toHaveURL(/\/sujets\/javascript$/);
  await expect(page.getByRole('heading', { level: 1, name: 'JavaScript' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Fondamentaux' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Promesses et asynchrone' })).toBeVisible();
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
