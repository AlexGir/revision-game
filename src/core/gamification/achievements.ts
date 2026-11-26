/**
 * Succès déblocables, définis de façon déclarative.
 *
 * Ajouter un badge = ajouter une entrée à `ACHIEVEMENTS`. Le moteur
 * (`evaluate`) ne change pas, et aucun autre fichier n'a besoin de connaître
 * la liste. C'est la condition posée au cahier des charges : des récompenses
 * paramétrables sans toucher au moteur de gamification.
 */

export interface AchievementContext {
  /** Sessions terminées, celle qui vient de finir incluse. */
  sessionCount: number;
  /** Bonnes réponses cumulées, toutes sessions confondues. */
  totalCorrect: number;
  /** Série courante après la session. */
  streakCurrent: number;
  /** Sans-faute sur la session qui vient de finir. */
  lastSessionPerfect: boolean;
  /**
   * Part des questions d'un sujet répondues juste au moins une fois, sujet par
   * sujet (0 à 1). Sert au badge de maîtrise.
   */
  subjectMastery: Record<string, number>;
}

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  isUnlocked: (context: AchievementContext) => boolean;
}

/** Seuil de maîtrise d'un sujet : 80 % de ses questions réussies au moins une fois. */
export const MASTERY_THRESHOLD = 0.8;

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-session',
    name: 'Premier pas',
    description: 'Terminer une première session de révision.',
    isUnlocked: (context) => context.sessionCount >= 1,
  },
  {
    id: 'correct-10',
    name: 'Dix sur dix',
    description: 'Répondre juste à 10 questions.',
    isUnlocked: (context) => context.totalCorrect >= 10,
  },
  {
    id: 'correct-100',
    name: 'Centurion',
    description: 'Répondre juste à 100 questions.',
    isUnlocked: (context) => context.totalCorrect >= 100,
  },
  {
    id: 'perfect-session',
    name: 'Sans faute',
    description: 'Terminer une session avec 100 % de réussite.',
    isUnlocked: (context) => context.lastSessionPerfect,
  },
  {
    id: 'streak-7',
    name: 'Une semaine',
    description: 'Réviser 7 jours consécutifs.',
    isUnlocked: (context) => context.streakCurrent >= 7,
  },
  {
    id: 'streak-30',
    name: 'Un mois',
    description: 'Réviser 30 jours consécutifs.',
    isUnlocked: (context) => context.streakCurrent >= 30,
  },
  {
    id: 'subject-mastery',
    name: 'Sujet maîtrisé',
    description: `Réussir au moins ${Math.round(MASTERY_THRESHOLD * 100)} % des questions d'un sujet.`,
    isUnlocked: (context) =>
      Object.values(context.subjectMastery).some((ratio) => ratio >= MASTERY_THRESHOLD),
  },
];

export function findAchievement(id: string): AchievementDefinition | undefined {
  return ACHIEVEMENTS.find((achievement) => achievement.id === id);
}

/** Renvoie les identifiants des succès débloqués par cette session, et eux seuls. */
export function evaluate(context: AchievementContext, alreadyUnlocked: string[]): string[] {
  const unlocked = new Set(alreadyUnlocked);
  return ACHIEVEMENTS.filter(
    (achievement) => !unlocked.has(achievement.id) && achievement.isUnlocked(context),
  ).map((achievement) => achievement.id);
}
