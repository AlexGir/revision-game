import type { Question, QuestionFormat } from '@/content/types';
import type { RevisionMode } from '../types';

/**
 * Correction d'une réponse. Le `switch` sur le discriminant est exhaustif et
 * se termine par un `never` : ajouter un format de question casse la
 * compilation ici, et nulle part ailleurs dans l'application.
 */

export type Answer =
  { format: 'multiple-choice'; choiceId: string } | { format: 'true-false'; value: boolean };

export interface GradeResult {
  correct: boolean;
  /**
   * Ce qu'il fallait répondre, sous une forme que l'écran de correction peut
   * afficher sans reconnaître le format : l'identifiant de la bonne
   * proposition, ou « Vrai » / « Faux ».
   */
  expected: string;
}

/** Erreur de programmation : une réponse d'un format qui n'est pas celui posé. */
export class AnswerFormatMismatchError extends Error {
  constructor(questionFormat: QuestionFormat, answerFormat: QuestionFormat) {
    super(`Réponse de format ${answerFormat} pour une question de format ${questionFormat}`);
    this.name = 'AnswerFormatMismatchError';
  }
}

export function grade(question: Question, answer: Answer): GradeResult {
  if (question.format !== answer.format) {
    throw new AnswerFormatMismatchError(question.format, answer.format);
  }

  switch (question.format) {
    case 'multiple-choice': {
      // Le garde ci-dessus a déjà aligné les formats ; ce test le redit au
      // compilateur, qui ne peut pas relier deux unions entre elles.
      if (answer.format !== 'multiple-choice') {
        throw new AnswerFormatMismatchError(question.format, answer.format);
      }
      return {
        correct: answer.choiceId === question.correctChoiceId,
        expected: question.correctChoiceId,
      };
    }
    case 'true-false': {
      if (answer.format !== 'true-false') {
        throw new AnswerFormatMismatchError(question.format, answer.format);
      }
      return {
        correct: answer.value === question.answer,
        expected: question.answer ? 'Vrai' : 'Faux',
      };
    }
    default: {
      const exhaustive: never = question;
      throw new Error(`Format de question non géré : ${JSON.stringify(exhaustive)}`);
    }
  }
}

/**
 * Formats de questions posées par un mode de révision.
 *
 * `undefined` signifie « tous les formats » : c'est ce qu'attend
 * `selectQuestions`, qui ne filtre pas si on ne lui donne pas de liste.
 */
export function formatsForMode(mode: RevisionMode): QuestionFormat[] | undefined {
  switch (mode) {
    case 'quiz':
      return ['multiple-choice'];
    case 'true-false':
      return ['true-false'];
    case 'review':
      return undefined;
    default: {
      const exhaustive: never = mode;
      throw new Error(`Mode de révision non géré : ${String(exhaustive)}`);
    }
  }
}
