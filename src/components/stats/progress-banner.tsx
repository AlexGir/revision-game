'use client';

import Link from 'next/link';
import { useProgress } from '@/features/progress-context';
import { ProgressBar } from '@/components/ui/progress-bar';

/**
 * Niveau, expérience et série, en haut de l'accueil.
 *
 * Rien ne s'affiche tant qu'aucune session n'a été jouée : un niveau 1 à zéro
 * XP et une série à zéro, le premier jour, annoncent un échec avant même
 * d'avoir commencé. La gamification se mérite, y compris à l'écran.
 */
export function ProgressBanner() {
  const { status, snapshot } = useProgress();

  if (status !== 'ready' || !snapshot || snapshot.stats.answered === 0) return null;

  return (
    <div className="animate-fade-up mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
      <div className="min-w-48">
        <p className="eyebrow text-muted">Niveau {snapshot.level.level}</p>
        <ProgressBar
          value={snapshot.level.xpInLevel}
          max={snapshot.level.xpForNextLevel}
          label={`${snapshot.level.xpInLevel} XP sur ${snapshot.level.xpForNextLevel} dans le niveau ${snapshot.level.level}`}
          className="mt-2"
        />
        <p className="numeral mt-2 text-xs text-muted">{snapshot.profile.xpTotal} XP au total</p>
      </div>

      <div>
        <p className="eyebrow text-muted">Série</p>
        <p className="numeral mt-1 font-display text-2xl">
          {snapshot.streak} jour{snapshot.streak > 1 ? 's' : ''}
        </p>
      </div>

      <Link href="/statistiques" className="eyebrow text-accent-text dark:text-accent">
        Voir les statistiques →
      </Link>
    </div>
  );
}
