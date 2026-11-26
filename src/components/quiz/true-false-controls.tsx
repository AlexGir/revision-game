'use client';

import type { TrueFalseQuestion } from '@/content/types';
import type { Answer } from '@/core/quiz/grading';
import { CheckIcon, CrossIcon } from './verdict-icon';

/**
 * Les deux réponses possibles d'une affirmation.
 *
 * Toujours visibles, y compris quand le swipe est disponible : un geste ne
 * remplace pas une commande, il la double. C'est la règle du cahier des
 * charges, et c'est aussi la seule façon de rester utilisable au clavier.
 */
export function TrueFalseControls({
  question,
  answer,
  onAnswer,
}: {
  question: TrueFalseQuestion;
  answer: Answer | undefined;
  onAnswer: (answer: Answer) => void;
}) {
  const answered = answer !== undefined;
  const given = answer?.format === 'true-false' ? answer.value : undefined;

  function styles(value: boolean): string {
    if (!answered) {
      return value
        ? 'border-rule hover:bg-success hover:text-success-fg'
        : 'border-rule hover:bg-danger hover:text-danger-fg';
    }
    const isExpected = question.answer === value;
    if (isExpected) return 'border-success text-success';
    if (given === value) return 'border-danger text-danger';
    return 'border-border text-muted opacity-60';
  }

  return (
    <div className="mt-8 grid grid-cols-2 gap-3">
      {[true, false].map((value) => (
        <button
          key={String(value)}
          type="button"
          disabled={answered}
          onClick={() => onAnswer({ format: 'true-false', value })}
          className={`flex items-center justify-center gap-2 border-2 px-4 py-5 font-display text-xl transition-colors disabled:cursor-default ${styles(value)}`}
        >
          {answered ? (
            question.answer === value ? (
              <CheckIcon className="h-5 w-5" />
            ) : given === value ? (
              <CrossIcon className="h-5 w-5" />
            ) : null
          ) : null}
          {value ? 'Vrai' : 'Faux'}
        </button>
      ))}
    </div>
  );
}
