import { expect, test } from '@playwright/test';

/**
 * Parcours de fumée de la phase 2 : le catalogue s'affiche et un sujet
 * s'ouvre. Les parcours de session (question, correction, fin) seront
 * couverts quand les écrans existeront.
 */

test("l'accueil liste les sujets par catégorie", async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Développement' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Langues' })).toBeVisible();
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

test('le thème sombre se mémorise', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /thème/ }).click();

  const stored = await page.evaluate(() => localStorage.getItem('theme'));
  expect(stored).toMatch(/^(light|dark)$/);
});
