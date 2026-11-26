'use client';

import { useEffect, useRef } from 'react';
import type { SessionEntry } from '@/core/quiz/session';
import { Button } from '@/components/ui/button';
import { ContentBlocks } from '@/components/ui/content-blocks';
import { CheckIcon, CrossIcon } from './verdict-icon';

/**
 * Écran de correction.
 *
 * Il ne dit pas seulement juste ou faux : il rappelle la réponse attendue puis
 * déroule l'explication complète, blocs de code et erreurs fréquentes
 * comprises. C'est le cœur pédagogique du produit, donc il occupe la place.
 *
 * Deux détails d'accessibilité qui ne se voient pas :
 * - le verdict est dans une région `aria-live`, donc annoncé sans déplacer le
 *   lecteur d'écran brutalement ;
 * - le focus est déplacé sur le titre du verdict, pour qu'un parcours au
 *   clavier continue dans la correction et pas au début de la page.
 */
export function AnswerFeedback({
  entry,
  isLast,
  onNext,
}: {
  entry: SessionEntry;
  isLast: boolean;
  onNext: () => void;
}) {
  const headingRef = useRef<HTMLParagraphElement>(null);
  const question = entry.ref.question;
  const correct = entry.correct === true;

  useEffect(() => {
    headingRef.current?.focus();
  }, [entry.ref.question.id]);

  const expected =
    question.format === 'true-false'
      ? question.answer
        ? 'Vrai'
        : 'Faux'
      : (question.choices.find((choice) => choice.id === question.correctChoiceId)?.text ?? '');

  return (
    <section
      aria-label="Correction"
      className="animate-fade-up rule-strong mt-10 pt-8"
      data-testid="answer-feedback"
    >
      <div aria-live="polite">
        <p
          ref={headingRef}
          tabIndex={-1}
          className={`flex items-center gap-2 font-display text-xl outline-none ${
            correct ? 'text-success' : 'text-danger'
          }`}
        >
          {correct ? <CheckIcon className="h-5 w-5" /> : <CrossIcon className="h-5 w-5" />}
          {correct ? 'Bonne réponse' : 'Pas tout à fait'}
        </p>
      </div>

      {!correct ? (
        <p className="mt-3 text-muted">
          Réponse attendue : <span className="text-fg">{expected}</span>
        </p>
      ) : null}

      <div className="mt-6 max-w-2xl">
        <ContentBlocks blocks={question.explanation} />
      </div>

      <div className="mt-10">
        <Button size="lg" onClick={onNext}>
          {isLast ? 'Voir le résultat' : 'Question suivante'}
          <span aria-hidden="true">→</span>
        </Button>
      </div>
    </section>
  );
}
