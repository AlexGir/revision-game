/**
 * Rend les icônes d'installation dans `public/icons/`.
 *
 * Pourquoi des PNG commités plutôt qu'une génération au build : Android et
 * iOS veulent des bitmaps à des tailles fixes, et ces fichiers ne changent
 * que si l'icône change. Les générer à chaque build ajouterait une façon de
 * faire échouer la production pour un fichier figé.
 *
 * Pourquoi Playwright : il est déjà une dépendance de ce dépôt pour les tests
 * de bout en bout, et le portfolio utilise le même procédé pour ses planches
 * et sa carte de partage. Pas de second mécanisme, pas de dépendance de plus.
 *
 * Aucun accès réseau nécessaire : l'icône n'est faite que de formes.
 *
 *   pnpm icons:capture
 */
import { chromium } from '@playwright/test';
import { mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const OUTPUT_DIR = join(import.meta.dirname, '../public/icons');

/** Violet `--color-accent` et blanc : les mêmes valeurs que le design system. */
const BACKGROUND = '#5928ff';
const STROKE = '#ffffff';

/**
 * Le glyphe occupe 56 % du carré, centré. Android recadre les icônes
 * `maskable` en cercle ou en « squircle » selon le lanceur, et ne garantit
 * que les 80 % centraux : une coche plus large se ferait rogner les pointes.
 */
function svg(size: number): string {
  const inset = size * 0.22;
  const span = size - inset * 2;
  const stroke = Math.round(size * 0.1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" fill="${BACKGROUND}" />
    <path
      d="M${inset} ${inset + span * 0.52} L${inset + span * 0.36} ${inset + span * 0.86} L${inset + span} ${inset + span * 0.14}"
      fill="none"
      stroke="${STROKE}"
      stroke-width="${stroke}"
      stroke-linecap="square"
    />
  </svg>`;
}

const ICONS = [
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  // iOS n'applique pas de masque et affiche l'icône telle quelle, arrondie.
  { name: 'apple-touch-icon.png', size: 180 },
];

await mkdir(OUTPUT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();

for (const icon of ICONS) {
  await page.setViewportSize({ width: icon.size, height: icon.size });
  await page.setContent(
    `<!doctype html><html><head><style>html,body{margin:0;padding:0}</style></head><body>${svg(
      icon.size,
    )}</body></html>`,
  );

  const path = join(OUTPUT_DIR, icon.name);
  await page.screenshot({ path });

  const { size } = await stat(path);
  console.log(`${icon.name} — ${icon.size}px, ${Math.round(size / 1024)} ko`);
}

await browser.close();
