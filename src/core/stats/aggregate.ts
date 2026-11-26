import type { AttemptRecord, SessionRecord } from '../types';

/**
 * Agrégation des statistiques, à partir des seules données brutes.
 *
 * Rien n'est stocké sous forme agrégée : un compteur dénormalisé finit
 * toujours par mentir après un import, une migration ou un bug. Le volume est
 * personnel (quelques milliers de réponses), donc recalculer est largement
 * assez rapide.
 */

export interface SubjectStats {
  subjectId: string;
  /** Nombre de réponses données (une question revue compte deux fois). */
  answered: number;
  correct: number;
  /** Pourcentage entier de réussite. */
  accuracy: number;
  /** Questions distinctes rencontrées. */
  questionsSeen: number;
  /** Questions distinctes réussies au moins une fois. */
  questionsCorrect: number;
}

export interface Stats {
  answered: number;
  correct: number;
  accuracy: number;
  sessionCount: number;
  bySubject: SubjectStats[];
}

function percent(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

export function aggregate(input: { attempts: AttemptRecord[]; sessions: SessionRecord[] }): Stats {
  const bySubjectId = new Map<
    string,
    { answered: number; correct: number; seen: Set<string>; solved: Set<string> }
  >();

  for (const attempt of input.attempts) {
    const entry = bySubjectId.get(attempt.subjectId) ?? {
      answered: 0,
      correct: 0,
      seen: new Set<string>(),
      solved: new Set<string>(),
    };
    entry.answered += 1;
    entry.seen.add(attempt.questionId);
    if (attempt.correct) {
      entry.correct += 1;
      entry.solved.add(attempt.questionId);
    }
    bySubjectId.set(attempt.subjectId, entry);
  }

  const answered = input.attempts.length;
  const correct = input.attempts.filter((attempt) => attempt.correct).length;

  return {
    answered,
    correct,
    accuracy: percent(correct, answered),
    sessionCount: input.sessions.length,
    bySubject: [...bySubjectId.entries()]
      .map(([subjectId, entry]) => ({
        subjectId,
        answered: entry.answered,
        correct: entry.correct,
        accuracy: percent(entry.correct, entry.answered),
        questionsSeen: entry.seen.size,
        questionsCorrect: entry.solved.size,
      }))
      .sort((a, b) => b.answered - a.answered),
  };
}

/**
 * Part des questions de chaque sujet réussies au moins une fois, de 0 à 1.
 *
 * Prend le nombre total de questions par sujet en paramètre plutôt que
 * d'importer le catalogue : `core/` ne dépend d'aucun contenu particulier.
 */
export function masteryBySubject(
  attempts: AttemptRecord[],
  questionCountBySubject: Record<string, number>,
): Record<string, number> {
  const solved = new Map<string, Set<string>>();
  for (const attempt of attempts) {
    if (!attempt.correct) continue;
    const set = solved.get(attempt.subjectId) ?? new Set<string>();
    set.add(attempt.questionId);
    solved.set(attempt.subjectId, set);
  }

  const mastery: Record<string, number> = {};
  for (const [subjectId, total] of Object.entries(questionCountBySubject)) {
    if (total <= 0) continue;
    mastery[subjectId] = (solved.get(subjectId)?.size ?? 0) / total;
  }
  return mastery;
}
