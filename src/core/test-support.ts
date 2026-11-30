import type { MultipleChoiceQuestion, TrueFalseQuestion } from '@/content/types';
import type { ProgressSnapshot } from './progress-snapshot';
import type { QuestionRef } from './types';

/**
 * Fabriques de questions pour les tests des règles métier.
 *
 * Elles vivent ici plutôt que dupliquées dans chaque fichier de test : les
 * règles sont testées sous une dizaine d'angles, et une question valide
 * demande une bonne douzaine de champs.
 */

export function mcQuestion(
  id: string,
  overrides: Partial<MultipleChoiceQuestion> = {},
): MultipleChoiceQuestion {
  return {
    id,
    concept: 'test.concept',
    format: 'multiple-choice',
    difficulty: 'beginner',
    revision: 1,
    prompt: `Question ${id}`,
    choices: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
      { id: 'c', text: 'C' },
      { id: 'd', text: 'D' },
    ],
    correctChoiceId: 'a',
    explanation: [{ type: 'paragraph', text: 'Parce que.' }],
    ...overrides,
  };
}

export function tfQuestion(
  id: string,
  overrides: Partial<TrueFalseQuestion> = {},
): TrueFalseQuestion {
  return {
    id,
    concept: 'test.concept',
    format: 'true-false',
    difficulty: 'beginner',
    revision: 1,
    prompt: `Affirmation ${id}`,
    answer: true,
    explanation: [{ type: 'paragraph', text: 'Parce que.' }],
    ...overrides,
  };
}

export function ref(
  question: MultipleChoiceQuestion | TrueFalseQuestion,
  subjectId = 'javascript',
  chapterId = 'basics',
): QuestionRef {
  return { subjectId, chapterId, question };
}

/** Instantané de progression minimal, à surcharger champ par champ. */
export function progressSnapshot(overrides: Partial<ProgressSnapshot> = {}): ProgressSnapshot {
  return {
    profile: {
      id: 'local',
      xpTotal: 0,
      streak: { current: 0, best: 0, lastActiveDay: null },
    },
    level: { level: 1, xpInLevel: 0, xpForNextLevel: 100, percent: 0 },
    streak: 0,
    bestStreak: 0,
    stats: { answered: 0, correct: 0, accuracy: 0, sessionCount: 0, bySubject: [] },
    concepts: [],
    mastery: {},
    unlocked: [],
    recentSessions: [],
    ...overrides,
  };
}

/** Générateur de hasard déterministe : renvoie les valeurs données, en boucle. */
export function fakeRandom(values: number[]): () => number {
  let index = 0;
  return () => {
    const value = values[index % values.length] ?? 0;
    index += 1;
    return value;
  };
}
