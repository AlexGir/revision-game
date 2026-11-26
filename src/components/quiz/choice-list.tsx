'use client';

import type { MultipleChoiceQuestion } from '@/content/types';
import type { Answer } from '@/core/quiz/grading';
import { RichText } from '@/components/ui/rich-text';
import { CheckIcon, CrossIcon } from './verdict-icon';

/**
 * Les quatre propositions d'un QCM.
 *
 * Des `<button>` et non un groupe de boutons radio : répondre et valider sont
 * le même geste ici, il n'y a pas d'étape de confirmation à armer. Une fois la
 * réponse donnée, les boutons passent en `disabled`, ce qui les sort du
 * parcours de tabulation et empêche de se corriger après coup.
 *
 * L'état de chaque proposition est doublé d'un texte masqué visuellement :
 * un lecteur d'écran annonce « bonne réponse » ou « votre réponse, incorrecte »
 * là où l'œil voit une couleur et une icône.
 */
export function ChoiceList({
  question,
  answer,
  onAnswer,
}: {
  question: MultipleChoiceQuestion;
  /** Réponse déjà donnée, ou `undefined` tant que la question est ouverte. */
  answer: Answer | undefined;
  onAnswer: (answer: Answer) => void;
}) {
  const answered = answer !== undefined;
  const chosenId = answer?.format === 'multiple-choice' ? answer.choiceId : undefined;

  return (
    <ul className="stagger mt-8 grid gap-3">
      {question.choices.map((choice) => {
        const isCorrect = choice.id === question.correctChoiceId;
        const isChosen = choice.id === chosenId;

        const state = !answered
          ? 'border-border hover:border-rule hover:bg-surface'
          : isCorrect
            ? 'border-success text-success'
            : isChosen
              ? 'border-danger text-danger'
              : 'border-border text-muted opacity-60';

        return (
          <li key={choice.id} className="animate-fade-up">
            <button
              type="button"
              disabled={answered}
              onClick={() => onAnswer({ format: 'multiple-choice', choiceId: choice.id })}
              className={`flex w-full items-start gap-3 border-2 px-4 py-3.5 text-left transition-colors disabled:cursor-default ${state}`}
            >
              <span aria-hidden="true" className="numeral mt-0.5 shrink-0 text-sm">
                {answered && isCorrect ? (
                  <CheckIcon />
                ) : answered && isChosen ? (
                  <CrossIcon />
                ) : (
                  choice.id.toUpperCase()
                )}
              </span>

              <span className="min-w-0 leading-relaxed">
                <RichText>{choice.text}</RichText>
              </span>

              {answered && (isCorrect || isChosen) ? (
                <span className="sr-only">
                  {isCorrect ? 'Bonne réponse' : 'Votre réponse, incorrecte'}
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
