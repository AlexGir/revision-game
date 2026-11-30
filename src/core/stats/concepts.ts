import type { AttemptRecord } from '../types';

/**
 * Statistiques par notion, et repérage des lacunes.
 *
 * Une notion porte plusieurs questions, posées différemment : c'est elle qui
 * dit ce qui est compris, là où une question isolée peut avoir été devinée ou
 * retenue par cœur. Les réponses n'enregistrent que l'identifiant de la
 * question, donc la notion est résolue à la lecture, en passant le catalogue
 * sous forme de fonction : `core/` ne dépend d'aucun contenu.
 */

export interface ConceptStats {
  conceptId: string;
  subjectId: string;
  /** Réponses données, une question revue comptant chaque fois. */
  answered: number;
  correct: number;
  /** Pourcentage entier de bonnes réponses. */
  accuracy: number;
  /** Questions distinctes rencontrées. */
  questionsSeen: number;
  /** Date ISO de la dernière réponse. */
  lastAnsweredAt: string;
}

/** En dessous de ce taux de réussite, la notion est considérée comme fragile. */
export const WEAK_ACCURACY = 70;

/** Nombre minimum de réponses avant de juger : une erreur isolée ne prouve rien. */
export const WEAK_MIN_ANSWERS = 2;

export function aggregateConcepts(
  attempts: AttemptRecord[],
  conceptOf: (questionId: string) => string | undefined,
): ConceptStats[] {
  const byConcept = new Map<
    string,
    {
      subjectId: string;
      answered: number;
      correct: number;
      seen: Set<string>;
      lastAnsweredAt: string;
    }
  >();

  for (const attempt of attempts) {
    const conceptId = conceptOf(attempt.questionId);
    // Une question retirée du catalogue laisse des réponses orphelines :
    // elles comptent dans l'historique, mais plus dans aucune notion.
    if (!conceptId) continue;

    const entry = byConcept.get(conceptId) ?? {
      subjectId: attempt.subjectId,
      answered: 0,
      correct: 0,
      seen: new Set<string>(),
      lastAnsweredAt: attempt.answeredAt,
    };

    entry.answered += 1;
    if (attempt.correct) entry.correct += 1;
    entry.seen.add(attempt.questionId);
    if (attempt.answeredAt > entry.lastAnsweredAt) entry.lastAnsweredAt = attempt.answeredAt;

    byConcept.set(conceptId, entry);
  }

  return [...byConcept.entries()].map(([conceptId, entry]) => ({
    conceptId,
    subjectId: entry.subjectId,
    answered: entry.answered,
    correct: entry.correct,
    accuracy: Math.round((entry.correct / entry.answered) * 100),
    questionsSeen: entry.seen.size,
    lastAnsweredAt: entry.lastAnsweredAt,
  }));
}

export interface WeakConceptsOptions {
  /** Taux de réussite en dessous duquel une notion est fragile. */
  maxAccuracy?: number;
  /** Nombre de réponses minimum pour juger. */
  minAnswered?: number;
  /** Ne garder que les notions d'un sujet. */
  subjectId?: string;
}

/**
 * Les notions à revoir, de la plus fragile à la moins fragile.
 *
 * Deux garde-fous plutôt qu'un seuil sec : il faut au moins deux réponses pour
 * qu'une notion soit jugée, parce qu'une seule erreur peut être une faute
 * d'inattention, et le classement place d'abord le taux de réussite le plus
 * bas, puis la notion la plus travaillée, parce qu'une notion ratée dix fois
 * mérite plus d'attention qu'une notion ratée deux fois.
 */
export function weakConcepts(
  stats: ConceptStats[],
  options: WeakConceptsOptions = {},
): ConceptStats[] {
  const { maxAccuracy = WEAK_ACCURACY, minAnswered = WEAK_MIN_ANSWERS, subjectId } = options;

  return stats
    .filter((concept) => {
      if (subjectId && concept.subjectId !== subjectId) return false;
      return concept.answered >= minAnswered && concept.accuracy < maxAccuracy;
    })
    .sort((a, b) => a.accuracy - b.accuracy || b.answered - a.answered);
}
