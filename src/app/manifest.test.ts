import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from './manifest';

const PUBLIC_DIR = join(import.meta.dirname, '../../public');

/**
 * Le manifeste décrit des fichiers rendus par un script (`pnpm icons:capture`)
 * et commités. Rien n'échouerait au build s'ils manquaient : l'installation
 * se ferait simplement sans icône, et personne ne le verrait avant de
 * l'installer. Ce test est le garde-fou.
 */
describe('manifeste', () => {
  const data = manifest();

  it('déclare les champs exigés pour une installation', () => {
    expect(data.name).toBeTruthy();
    expect(data.short_name).toBeTruthy();
    expect(data.start_url).toBe('/');
    expect(data.display).toBe('standalone');
    expect(data.theme_color).toBeTruthy();
    expect(data.background_color).toBeTruthy();
  });

  it('pointe vers des icônes qui existent vraiment', () => {
    for (const icon of data.icons ?? []) {
      expect(existsSync(join(PUBLIC_DIR, icon.src)), icon.src).toBe(true);
    }
  });

  it('fournit les deux tailles attendues par Android, dont une masquable', () => {
    const sizes = (data.icons ?? []).map((icon) => icon.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect((data.icons ?? []).some((icon) => icon.purpose === 'maskable')).toBe(true);
  });

  it("embarque l'icône iOS, qui ne passe pas par le manifeste", () => {
    expect(existsSync(join(PUBLIC_DIR, 'icons/apple-touch-icon.png'))).toBe(true);
  });
});
