import type { Question } from '@/content/types';

/**
 * Modèles du domaine et des données utilisateur.
 *
 * Toutes les données utilisateur portent un `profileId`. Il vaut `'local'`
 * dans cette version mono-utilisateur : le multi-utilisateur devient alors une
 * clé à remplir, pas une refonte des modèles.
 *
 * Les dates sont des chaînes ISO 8601, sauf les jours de série qui sont des
 * `YYYY-MM-DD` **locaux** (voir `core/gamification/streak.ts`).
 */

/** Profil local unique de cette version. */
export const LOCAL_PROFILE_ID = 'local';

/**
 * Mode de révision. Il sélectionne le format des questions posées : un mode
 * n'est donc pas un format de plus, c'est un filtre.
 *
 * `review` est la session ciblée sur les notions fragiles : elle ne filtre pas
 * par format, puisqu'il s'agit de reprendre une notion sous toutes les formes
 * où elle a été posée.
 */
export type RevisionMode = 'quiz' | 'true-false' | 'review';

/** Une question avec son emplacement dans le catalogue. */
export interface QuestionRef {
  subjectId: string;
  chapterId: string;
  question: Question;
}

/** Une réponse donnée, enregistrée question par question. */
export interface AttemptRecord {
  id: string;
  profileId: string;
  sessionId: string;
  questionId: string;
  /**
   * Révision de la question au moment de la réponse. Permettra de distinguer
   * un échec réel d'un contenu qui a changé de sens depuis (répétition
   * espacée, pondération des questions).
   */
  questionRevision: number;
  subjectId: string;
  chapterId: string;
  correct: boolean;
  answeredAt: string;
  durationMs?: number;
}

/** Une session de révision terminée. */
export interface SessionRecord {
  id: string;
  profileId: string;
  subjectId: string;
  mode: RevisionMode;
  startedAt: string;
  endedAt: string;
  questionIds: string[];
  correctCount: number;
  totalCount: number;
  xpEarned: number;
}

/** Série de jours consécutifs avec au moins une session. */
export interface Streak {
  current: number;
  best: number;
  /** Dernier jour d'activité, `YYYY-MM-DD` local. `null` avant la première. */
  lastActiveDay: string | null;
}

/**
 * Profil de progression. Le niveau n'est pas stocké : il se calcule depuis
 * `xpTotal` (`levelFromXp`), sinon les deux peuvent divergir.
 */
export interface ProfileRecord {
  id: string;
  xpTotal: number;
  streak: Streak;
}

export interface AchievementRecord {
  profileId: string;
  achievementId: string;
  unlockedAt: string;
}

export interface PreferencesRecord {
  profileId: string;
  /** Nombre de questions par session. */
  sessionLength: number;
}

export function createProfile(profileId: string): ProfileRecord {
  return {
    id: profileId,
    xpTotal: 0,
    streak: { current: 0, best: 0, lastActiveDay: null },
  };
}

export const DEFAULT_SESSION_LENGTH = 10;

export function createPreferences(profileId: string): PreferencesRecord {
  return { profileId, sessionLength: DEFAULT_SESSION_LENGTH };
}
