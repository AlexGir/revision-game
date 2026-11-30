import { expect, test, type Page } from '@playwright/test';

/**
 * La progression vue hors session : page de statistiques, bandeau de niveau
 * et progression sur les cartes de sujet.
 *
 * Chaque test part d'un contexte neuf, donc d'un stockage vide : l'état
 * initial est un vrai cas d'usage, pas un accident.
 */

async function playSpanishTrueFalse(page: Page) {
  await page.goto('/sujets/spanish/vrai-ou-faux');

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

test("les statistiques invitent à jouer tant que rien n'a été traité", async ({ page }) => {
  await page.goto('/statistiques');

  await expect(page.getByRole('heading', { level: 1, name: 'Statistiques' })).toBeVisible();
  await expect(page.getByText(/Rien à montrer/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Choisir un sujet' })).toBeVisible();
});

test('une session remplit les statistiques', async ({ page }) => {
  await playSpanishTrueFalse(page);

  await page.goto('/statistiques');

  await expect(page.getByText('Questions traitées')).toBeVisible();
  await expect(page.getByText('Par sujet')).toBeVisible();
  await expect(page.getByRole('link', { name: /^Espagnol/ })).toBeVisible();

  // Le premier succès est débloqué et daté.
  await expect(page.getByText('Premier pas')).toBeVisible();
  await expect(page.getByText(/Débloqué le/)).toBeVisible();

  // La session apparaît dans l'historique, avec son mode traduit.
  await expect(page.getByRole('cell', { name: 'Vrai ou faux' })).toBeVisible();
});

test("l'accueil montre le niveau et la progression par sujet", async ({ page }) => {
  await playSpanishTrueFalse(page);

  await page.goto('/');

  await expect(page.getByText(/^Niveau \d+$/)).toBeVisible();
  await expect(page.getByText(/XP au total/)).toBeVisible();
  await expect(page.getByText(/réussies ·/).first()).toBeVisible();

  // Un sujet jamais ouvert le dit, au lieu d'afficher une barre vide. Il y en
  // a plusieurs au catalogue, d'où le premier.
  await expect(page.getByText('Jamais révisé').first()).toBeVisible();
});
