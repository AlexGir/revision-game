import { ACHIEVEMENTS, type AchievementDefinition } from './gamification/achievements';
import { levelFromXp, type LevelProgress } from './gamification/levels';
import { visibleStreak } from './gamification/streak';
import type { ProgressRepositories } from './ports/repositories';
import { aggregate, masteryBySubject, type Stats } from './stats/aggregate';
import { aggregateConcepts, type ConceptStats } from './stats/concepts';
import type { ProfileRecord, SessionRecord } from './types';

/**
 * Lecture de la progression, en un seul passage.
 *
 * Le pendant de `completeSession` : celui-ci écrit, celui-là lit. Tout est
 * recalculé depuis les réponses brutes, rien n'est stocké agrégé, et le volume
 * personnel (quelques milliers de lignes) rend ce choix sans conséquence.
 *
 * Un seul chargement pour toute l'application : les cartes de sujet, le
 * bandeau de niveau et la page de statistiques lisent le même instantané,
 * plutôt que d'ouvrir chacun leur transaction.
 */

export interface UnlockedAchievement {
  definition: AchievementDefinition;
  unlockedAt: string;
}

export interface ProgressSnapshot {
  profile: ProfileRecord;
  level: LevelProgress;
  /**
   * Série telle qu'elle doit être affichée aujourd'hui : une série dont le
   * dernier jour n'est ni aujourd'hui ni hier vaut zéro, même si la base
   * garde encore son ancienne valeur.
   */
  streak: number;
  bestStreak: number;
  stats: Stats;
  /**
   * Statistiques par notion, d'où se déduisent les lacunes. Les notions
   * jamais rencontrées n'y figurent pas : on ne peut rien dire d'elles.
   */
  concepts: ConceptStats[];
  /** Part des questions réussies au moins une fois, par sujet, de 0 à 1. */
  mastery: Record<string, number>;
  unlocked: UnlockedAchievement[];
  /** Sessions les plus récentes d'abord. */
  recentSessions: SessionRecord[];
}

export interface LoadProgressInput {
  profileId: string;
  /** Jour local `YYYY-MM-DD`, pour juger si la série tient encore. */
  today: string;
  questionCountBySubject: Record<string, number>;
  /**
   * Notion révisée par une question. Passée en fonction plutôt qu'en table :
   * `core/` n'a pas à connaître le catalogue, et une question disparue rend
   * simplement `undefined`.
   */
  conceptOf: (questionId: string) => string | undefined;
  /** Nombre de sessions d'historique à remonter. */
  historyLength?: number;
}

export async function loadProgress(
  repositories: ProgressRepositories,
  input: LoadProgressInput,
): Promise<ProgressSnapshot> {
  const { profileId, today, historyLength = 10 } = input;

  const [profile, attempts, sessions, unlockedRecords, recentSessions] = await Promise.all([
    repositories.profiles.get(profileId),
    repositories.attempts.listByProfile(profileId),
    repositories.sessions.count(profileId),
    repositories.achievements.listUnlocked(profileId),
    repositories.sessions.listRecent(profileId, historyLength),
  ]);

  const stats = aggregate({ attempts, sessions: [] });

  return {
    profile,
    level: levelFromXp(profile.xpTotal),
    streak: visibleStreak(profile.streak, today),
    bestStreak: profile.streak.best,
    // `aggregate` compte les sessions depuis la liste qu'on lui passe ; ici
    // c'est le dépôt qui sait les compter sans toutes les charger.
    stats: { ...stats, sessionCount: sessions },
    concepts: aggregateConcepts(attempts, input.conceptOf),
    mastery: masteryBySubject(attempts, input.questionCountBySubject),
    unlocked: unlockedRecords
      .map((record) => {
        const definition = ACHIEVEMENTS.find(
          (achievement) => achievement.id === record.achievementId,
        );
        return definition ? { definition, unlockedAt: record.unlockedAt } : null;
      })
      // Un succès retiré du catalogue ne doit pas faire planter la page de
      // statistiques de quelqu'un qui l'avait débloqué.
      .filter((entry): entry is UnlockedAchievement => entry !== null)
      .sort((a, b) => b.unlockedAt.localeCompare(a.unlockedAt)),
    recentSessions,
  };
}

/** Progression affichable d'un sujet, dérivée de l'instantané. */
export interface SubjectProgressView {
  /** Questions distinctes réussies au moins une fois. */
  solved: number;
  total: number;
  /** Pourcentage entier de questions maîtrisées. */
  percent: number;
  /** Taux de réussite sur toutes les réponses données, ou `null` si aucune. */
  accuracy: number | null;
  answered: number;
}

export function subjectProgress(
  snapshot: ProgressSnapshot,
  subjectId: string,
  total: number,
): SubjectProgressView {
  const entry = snapshot.stats.bySubject.find((subject) => subject.subjectId === subjectId);
  const solved = entry?.questionsCorrect ?? 0;
  return {
    solved,
    total,
    percent: total === 0 ? 0 : Math.round((solved / total) * 100),
    accuracy: entry ? entry.accuracy : null,
    answered: entry?.answered ?? 0,
  };
}
