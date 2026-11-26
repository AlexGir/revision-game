import type { Streak } from '../types';

/**
 * Série de jours consécutifs.
 *
 * Tout est calculé sur des jours **locaux** au format `YYYY-MM-DD`, jamais sur
 * des timestamps UTC : une session du soir à 23 h en France tombe le lendemain
 * en UTC, et la série se casserait à tort un jour sur deux. `localDay`
 * n'utilise donc pas `toISOString`, qui est le piège classique.
 *
 * Le jour précédent est calculé en construisant une date locale à midi avant
 * de retirer 24 h : à minuit, un changement d'heure (23 h ou 25 h dans la
 * journée) peut faire atterrir le calcul sur le mauvais jour.
 */

export function localDay(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function previousDay(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  if (year === undefined || month === undefined || date === undefined) {
    throw new Error(`Jour invalide : ${day}`);
  }
  const noon = new Date(year, month - 1, date, 12, 0, 0, 0);
  noon.setDate(noon.getDate() - 1);
  return localDay(noon);
}

export interface StreakUpdate {
  streak: Streak;
  /** Vrai si cette activité fait avancer la série (première du jour). */
  advanced: boolean;
  /** Vrai si la série repart de 1 après une interruption. */
  reset: boolean;
}

/** Applique une activité du jour `today` à une série existante. */
export function registerActivity(streak: Streak, today: string): StreakUpdate {
  if (streak.lastActiveDay === today) {
    return { streak, advanced: false, reset: false };
  }

  const continues = streak.lastActiveDay === previousDay(today);
  const current = continues ? streak.current + 1 : 1;

  return {
    streak: {
      current,
      best: Math.max(streak.best, current),
      lastActiveDay: today,
    },
    advanced: true,
    reset: !continues && streak.lastActiveDay !== null,
  };
}

/**
 * Série telle qu'elle doit être *affichée* un jour donné : une série dont le
 * dernier jour n'est ni aujourd'hui ni hier est déjà perdue, même si rien ne
 * l'a encore enregistré en base.
 */
export function visibleStreak(streak: Streak, today: string): number {
  if (streak.lastActiveDay === null) return 0;
  if (streak.lastActiveDay === today || streak.lastActiveDay === previousDay(today)) {
    return streak.current;
  }
  return 0;
}
