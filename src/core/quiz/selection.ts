import type { Difficulty, QuestionFormat } from '@/content/types';
import type { QuestionRef } from '../types';

/**
 * Sélection des questions d'une session.
 *
 * Le hasard est injecté (`random`) plutôt que pris sur `Math.random` :
 * c'est ce qui rend la sélection testable de façon déterministe. Le filtrage
 * est volontairement sans état : une pondération par résultats passés
 * (répétition espacée) s'ajoutera ici en passant un score par question, sans
 * changer la signature appelée par l'interface.
 */

export interface SelectionOptions {
  /** Nombre maximum de questions. Une session plus courte est renvoyée tel quel. */
  limit: number;
  formats?: QuestionFormat[];
  chapterIds?: string[];
  difficulties?: Difficulty[];
  /** Notions à réviser : c'est par là qu'une session ciblée passera. */
  concepts?: string[];
  /** Généralement `Math.random`. Injecté pour les tests. */
  random?: () => number;
}

export function filterQuestions(
  pool: QuestionRef[],
  options: Pick<SelectionOptions, 'formats' | 'chapterIds' | 'difficulties' | 'concepts'>,
): QuestionRef[] {
  return pool.filter((ref) => {
    if (options.formats && !options.formats.includes(ref.question.format)) return false;
    if (options.chapterIds && !options.chapterIds.includes(ref.chapterId)) return false;
    if (options.difficulties && !options.difficulties.includes(ref.question.difficulty)) {
      return false;
    }
    if (options.concepts && !options.concepts.includes(ref.question.concept)) return false;
    return true;
  });
}

/** Mélange de Fisher-Yates sur une copie : l'entrée n'est jamais mutée. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const a = result[i];
    const b = result[j];
    // `noUncheckedIndexedAccess` : les deux indices sont dans les bornes, mais
    // le compilateur ne le sait pas.
    if (a !== undefined && b !== undefined) {
      result[i] = b;
      result[j] = a;
    }
  }
  return result;
}

export function selectQuestions(pool: QuestionRef[], options: SelectionOptions): QuestionRef[] {
  const filtered = filterQuestions(pool, options);
  return shuffle(filtered, options.random).slice(0, Math.max(0, options.limit));
}
