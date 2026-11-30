import { expect, test, type Page } from '@playwright/test';

/**
 * Le parcours des lacunes, de bout en bout : rater une notion, la voir
 * remonter, et la réviser dans une session qui ne pose qu'elle.
 *
 * Le scénario passe par l'espagnol en vrai ou faux : répondre « Vrai » à tout
 * donne une notion à 50 % sur deux réponses, donc fragile, et laisse les
 * autres au-dessus du seuil.
 */

async function answerEverythingTrue(page: Page) {
  for (let guard = 0; guard < 20; guard += 1) {
    await page.getByRole('button', { name: 'Vrai' }).click();
    await expect(page.getByTestId('answer-feedback')).toBeVisible();

    const result = page.getByRole('button', { name: 'Voir le résultat' });
    if (await result.isVisible()) {
      await result.click();
      await expect(page.getByText('Expérience gagnée')).toBeVisible();
      return;
    }
    await page.getByRole('button', { name: 'Question suivante' }).click();
  }
  throw new Error('La session ne se termine pas');
}

test('une notion ratée remonte et mène à une session ciblée', async ({ page }) => {
  await page.goto('/sujets/spanish/vrai-ou-faux');
  await answerEverythingTrue(page);

  // Sur la page du sujet, la proposition apparaît et nomme la notion.
  await page.goto('/sujets/spanish');
  const callout = page.getByRole('link', { name: /Réviser tes lacunes/ });
  await expect(callout).toBeVisible();
  await expect(callout).toContainText('Faux amis');

  // Elle mène à une session qui ne pose que cette notion : deux questions.
  await callout.click();
  await expect(page).toHaveURL(/\/sujets\/spanish\/lacunes$/);
  await expect(page.getByText('1 / 2')).toBeVisible();
  // `exact` pour ne pas attraper l'annonce de route de Next, qui reprend le
  // titre de la page.
  await expect(page.getByText('Lacunes', { exact: true })).toBeVisible();
});

test('les statistiques listent les notions à revoir', async ({ page }) => {
  await page.goto('/sujets/spanish/vrai-ou-faux');
  await answerEverythingTrue(page);

  await page.goto('/statistiques');
  await expect(page.getByRole('heading', { name: 'À revoir' })).toBeVisible();

  const entry = page.getByRole('link', { name: /Faux amis/ });
  await expect(entry).toBeVisible();
  await expect(entry).toContainText('50 %');
  await expect(entry).toHaveAttribute('href', '/sujets/spanish/lacunes');
});

test("sans historique, la session ciblée le dit au lieu de s'ouvrir vide", async ({ page }) => {
  await page.goto('/sujets/nodejs/lacunes');

  await expect(page.getByRole('heading', { name: /Rien à revoir/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Réviser Node\.js/ })).toBeVisible();
});

test("la page d'un sujet jamais révisé ne propose pas de session ciblée", async ({ page }) => {
  await page.goto('/sujets/express');
  await expect(page.getByRole('link', { name: /Réviser tes lacunes/ })).toHaveCount(0);
});
