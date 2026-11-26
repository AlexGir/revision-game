'use client';

import type { SessionEntry } from '@/core/quiz/session';
import type { Answer } from '@/core/quiz/grading';
import { ContentBlocks } from '@/components/ui/content-blocks';
import { RichText } from '@/components/ui/rich-text';
import { ChoiceList } from './choice-list';
import { SwipeArea } from './swipe-area';
import { TrueFalseControls } from './true-false-controls';

/**
 * L'énoncé et ses commandes de réponse.
 *
 * Le `switch` sur le format est exhaustif : ajouter un format de question
 * casse la compilation ici, ce qui est exactement l'endroit où il faut décider
 * à quoi il ressemble.
 *
 * En vrai ou faux, l'affirmation est glissable à droite pour « vrai » et à
 * gauche pour « faux ». Les deux boutons restent sous la carte dans tous les
 * cas : le geste double la commande, il ne la remplace pas.
 */
export function QuestionView({
  entry,
  onAnswer,
}: {
  entry: SessionEntry;
  onAnswer: (answer: Answer) => void;
}) {
  const question = entry.ref.question;
  const answered = entry.answer !== undefined;

  // L'énoncé est le titre de l'écran : c'est le `h1` de la page de session,
  // qui n'en a pas d'autre. Le bandeau de progression, lui, est de la
  // navigation, pas un titre.
  const prompt = (
    <h1 className="display-sm font-display">
      <RichText>{question.prompt}</RichText>
    </h1>
  );

  const context = question.context ? (
    <div className="mt-5">
      <ContentBlocks blocks={question.context} />
    </div>
  ) : null;

  switch (question.format) {
    case 'multiple-choice':
      return (
        <div className="animate-fade-up">
          {prompt}
          {context}
          <ChoiceList question={question} answer={entry.answer} onAnswer={onAnswer} />
        </div>
      );

    case 'true-false':
      return (
        <div className="animate-fade-up">
          <SwipeArea
            disabled={answered}
            onSwipeRight={() => onAnswer({ format: 'true-false', value: true })}
            onSwipeLeft={() => onAnswer({ format: 'true-false', value: false })}
          >
            <div className="border-2 border-border bg-surface px-5 py-6">
              {prompt}
              {context}
            </div>
          </SwipeArea>

          <p className="touch-only eyebrow mt-3 text-center text-muted">
            Glisse à droite pour vrai, à gauche pour faux
          </p>

          <TrueFalseControls question={question} answer={entry.answer} onAnswer={onAnswer} />
        </div>
      );

    default: {
      const exhaustive: never = question;
      throw new Error(`Format de question non géré : ${JSON.stringify(exhaustive)}`);
    }
  }
}
