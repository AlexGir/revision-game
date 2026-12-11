import { expect, test, type Page } from '@playwright/test';

/**
 * Finitions : raccourcis clavier, longueur de session choisie, export et
 * import des données.
 */

async function finishSpanishSession(page: Page) {
  for (let guard = 0; guard < 25; guard += 1) {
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

test('le clavier répond et enchaîne les questions', async ({ page }) => {
  await page.goto('/sujets/javascript/quiz');
  await expect(page.getByRole('progressbar')).toBeVisible();

  await page.keyboard.press('1');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();

  await page.keyboard.press('Enter');
  await expect(page.getByTestId('answer-feedback')).toBeHidden();
  await expect(page.getByText('2 / 9')).toBeVisible();

  // En vrai ou faux, ce sont V et F. On attend que la session soit prête :
  // la longueur vient des préférences, donc du stockage, donc d'un aller-retour.
  await page.goto('/sujets/javascript/vrai-ou-faux');
  await expect(page.getByRole('button', { name: 'Vrai' })).toBeVisible();
  await page.keyboard.press('v');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
});

test('la longueur de session choisie est appliquée et retenue', async ({ page }) => {
  await page.goto('/sujets/javascript');
  // On clique l'étiquette, comme un utilisateur : le bouton radio lui-même
  // est masqué visuellement et c'est le label qui porte la pastille.
  // Le clic est rejoué jusqu'à ce qu'il porte : la page est visible avant
  // d'être hydratée, et un clic arrivé avant l'hydratation est perdu sans
  // laisser de trace. C'est le comportement de l'application, pas un défaut
  // du test, donc le test l'absorbe au lieu de le masquer par une attente
  // fixe.
  await expect(async () => {
    await page.getByText('5 questions').click();
    await expect(page.getByRole('radio', { name: '5 questions' })).toBeChecked({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });

  await page.getByRole('link', { name: /^Quiz/ }).click();
  await expect(page.getByText('1 / 5')).toBeVisible();

  // Le choix survit à un rechargement : il est dans le même stockage que le reste.
  await page.goto('/sujets/javascript');
  await expect(page.getByRole('radio', { name: '5 questions' })).toBeChecked();
});

test('un export se relit dans un navigateur vierge', async ({ page, browser }) => {
  await page.goto('/sujets/spanish/vrai-ou-faux');
  await finishSpanishSession(page);

  await page.goto('/statistiques');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Exporter mes données' }).click(),
  ]);
  const file = await download.path();
  expect(file).toBeTruthy();

  const origin = new URL(page.url()).origin;
  const fresh = await browser.newContext();
  const other = await fresh.newPage();
  await other.goto(`${origin}/statistiques`);

  // Stockage vierge : rien à montrer, mais le bloc de sauvegarde est là,
  // puisque c'est exactement l'écran sur lequel on vient restaurer.
  await expect(other.getByText(/Rien à montrer/)).toBeVisible();
  await other.locator('input[type="file"]').setInputFiles(file!);

  await expect(other.getByText(/Sauvegarde restaurée/)).toBeVisible();
  await expect(other.getByText('Questions traitées')).toBeVisible();
  await expect(other.getByRole('link', { name: /^Espagnol/ })).toBeVisible();

  await fresh.close();
});

test("un fichier qui n'est pas une sauvegarde est refusé avec un message", async ({ page }) => {
  await page.goto('/statistiques');

  await page.locator('input[type="file"]').setInputFiles({
    name: 'photo.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"hello":"world"}'),
  });

  await expect(page.getByText(/n'est pas une sauvegarde/)).toBeVisible();
});
