/**
 * Niveaux dérivés des XP.
 *
 * Le niveau n'est jamais stocké : il se recalcule depuis `xpTotal`, donc les
 * deux ne peuvent pas divergir après une migration ou un import de données.
 *
 * Courbe : le niveau 2 coûte 100 XP, et chaque niveau suivant coûte 50 XP de
 * plus que le précédent. Assez plat pour que les premières sessions fassent
 * monter vite, assez croissant pour que le niveau garde du sens ensuite.
 */

const FIRST_LEVEL_COST = 100;
const COST_INCREMENT = 50;

/** XP cumulés nécessaires pour atteindre `level` (niveau 1 = 0 XP). */
export function xpToReachLevel(level: number): number {
  if (level <= 1) return 0;
  let total = 0;
  for (let l = 2; l <= level; l += 1) {
    total += FIRST_LEVEL_COST + (l - 2) * COST_INCREMENT;
  }
  return total;
}

export interface LevelProgress {
  level: number;
  /** XP acquis dans le niveau courant. */
  xpInLevel: number;
  /** XP nécessaires pour passer au niveau suivant. */
  xpForNextLevel: number;
  /** Progression dans le niveau, de 0 à 100 (entier). */
  percent: number;
}

export function levelFromXp(xpTotal: number): LevelProgress {
  const xp = Math.max(0, Math.floor(xpTotal));
  let level = 1;
  while (xp >= xpToReachLevel(level + 1)) {
    level += 1;
  }
  const floor = xpToReachLevel(level);
  const next = xpToReachLevel(level + 1);
  const span = next - floor;
  const xpInLevel = xp - floor;
  return {
    level,
    xpInLevel,
    xpForNextLevel: span,
    percent: span === 0 ? 0 : Math.round((xpInLevel / span) * 100),
  };
}
