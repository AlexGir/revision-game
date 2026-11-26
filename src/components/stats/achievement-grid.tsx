'use client';

import { ACHIEVEMENTS } from '@/core/gamification/achievements';
import type { ProgressSnapshot } from '@/core/progress-snapshot';
import { formatDay } from '@/lib/format';
import { CheckIcon } from '@/components/quiz/verdict-icon';

/**
 * Tous les succès, débloqués ou non.
 *
 * Les verrouillés restent visibles et lisibles : un badge caché ne motive
 * personne, et leur description dit ce qu'il reste à faire. L'état est porté
 * par une icône et un libellé, pas seulement par l'opacité.
 */
export function AchievementGrid({ snapshot }: { snapshot: ProgressSnapshot }) {
  const unlockedById = new Map(
    snapshot.unlocked.map((entry) => [entry.definition.id, entry.unlockedAt]),
  );

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {ACHIEVEMENTS.map((achievement) => {
        const unlockedAt = unlockedById.get(achievement.id);

        return (
          <li
            key={achievement.id}
            className={`border-l-2 px-4 py-3 ${
              unlockedAt ? 'border-accent bg-surface' : 'border-border'
            }`}
          >
            <p className="flex items-center gap-2 font-display text-lg">
              {unlockedAt ? (
                <span className="text-success">
                  <CheckIcon />
                </span>
              ) : null}
              {achievement.name}
            </p>
            <p className="mt-1 text-sm text-muted">{achievement.description}</p>
            <p className="eyebrow mt-2 text-muted">
              {unlockedAt ? `Débloqué le ${formatDay(unlockedAt)}` : 'À débloquer'}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
