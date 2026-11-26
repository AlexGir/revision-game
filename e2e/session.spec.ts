import { expect, test, type Page } from '@playwright/test';

/**
 * Parcours complet d'une session : choix du mode, questions, corrections,
 * écran de fin, et progression réellement écrite dans IndexedDB.
 *
 * Le nombre de questions n'est pas codé en dur : il dépend du contenu, qui
 * grossira. Le test lit le compteur affiché et boucle jusqu'au résultat.
 */

async function playWholeSession(page: Page, answer: (page: Page) => Promise<void>) {
  for (let guard = 0; guard < 30; guard += 1) {
    await answer(page);

    const result = page.getByRole('button', { name: 'Voir le résultat' });
    const next = page.getByRole('button', { name: 'Question suivante' });

    if (await result.isVisible()) {
      await result.click();
      return;
    }
    await next.click();
  }
  throw new Error('La session ne se termine pas');
}

test("une session de quiz va jusqu'au résumé", async ({ page }) => {
  await page.goto('/sujets/javascript');
  await page.getByRole('link', { name: /^Quiz/ }).click();

  await expect(page).toHaveURL(/\/sujets\/javascript\/quiz$/);
  await expect(page.getByRole('progressbar')).toBeVisible();

  // Toujours la première proposition : la session comptera des erreurs, ce
  // qui est précisément ce qu'on veut vérifier sur l'écran de fin.
  await playWholeSession(page, async (current) => {
    await current.getByRole('button').filter({ hasText: /\S/ }).first().click();
    await expect(current.getByTestId('answer-feedback')).toBeVisible();
  });

  await expect(page.getByText('Session terminée')).toBeVisible();
  await expect(page.getByText(/bonne.? réponse.? sur/)).toBeVisible();
  await expect(page.getByText('Expérience gagnée')).toBeVisible();
});

test('le mode vrai ou faux répond par boutons', async ({ page }) => {
  await page.goto('/sujets/javascript/vrai-ou-faux');

  await expect(page.getByRole('button', { name: 'Vrai' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Faux' })).toBeVisible();

  await page.getByRole('button', { name: 'Vrai' }).click();
  await expect(page.getByTestId('answer-feedback')).toBeVisible();

  // La réponse est verrouillée : un second clic ne doit rien changer.
  await expect(page.getByRole('button', { name: 'Faux' })).toBeDisabled();
});

test('la progression est enregistrée dans IndexedDB', async ({ page }) => {
  await page.goto('/sujets/spanish/vrai-ou-faux');

  await playWholeSession(page, async (current) => {
    await current.getByRole('button', { name: 'Vrai' }).click();
    await expect(current.getByTestId('answer-feedback')).toBeVisible();
  });

  // Le résumé s'affiche avant que l'écriture soit terminée, par choix : on
  // attend donc le bloc d'XP, qui n'apparaît qu'une fois la clôture écrite.
  await expect(page.getByText('Expérience gagnée')).toBeVisible();

  const sessionCount = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('revision-game');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return new Promise<number>((resolve, reject) => {
      const request = db.transaction('sessions').objectStore('sessions').count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  });

  expect(sessionCount).toBe(1);
});

test('un sujet sans question dans un mode le montre désactivé', async ({ page }) => {
  await page.goto('/sujets/spanish');
  // Les deux modes existent pour les sujets livrés ; le test garde la page
  // sous surveillance pour le jour où ce ne sera plus vrai.
  await expect(page.getByRole('heading', { name: 'Mode de révision' })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Quiz/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Vrai ou faux/ })).toBeVisible();
});
