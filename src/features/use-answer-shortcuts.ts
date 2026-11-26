'use client';

import { useEffect } from 'react';
import type { Question } from '@/content/types';
import type { Answer } from '@/core/quiz/grading';
import type { SessionPhase } from '@/core/quiz/session';

/**
 * Raccourcis clavier pendant une session.
 *
 * Réviser au clavier change la nature de l'exercice : on enchaîne les
 * questions sans quitter des yeux l'énoncé. Les commandes restent les mêmes
 * que celles affichées, ce sont des accélérateurs et pas une interface
 * parallèle.
 *
 * - `1` à `4`, ou `a` à `d`, choisissent une proposition de QCM.
 * - `v` et `f` répondent vrai ou faux.
 * - `Entrée` passe à la suite une fois la correction affichée.
 *
 * Les combinaisons avec Ctrl, Alt ou Cmd sont ignorées : elles appartiennent
 * au navigateur. Les frappes dans un champ de saisie aussi, pour le jour où
 * il y aura un format à réponse libre.
 */

const CHOICE_KEYS = ['1', '2', '3', '4'];
const CHOICE_LETTERS = ['a', 'b', 'c', 'd'];

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
    target.getAttribute('role') === 'textbox'
  );
}

export function useAnswerShortcuts({
  question,
  phase,
  onAnswer,
  onNext,
}: {
  question: Question | null;
  phase: SessionPhase;
  onAnswer: (answer: Answer) => void;
  onNext: () => void;
}) {
  useEffect(() => {
    if (!question) return;

    function handle(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      if (!question) return;

      if (phase === 'feedback') {
        if (event.key === 'Enter') {
          event.preventDefault();
          onNext();
        }
        return;
      }

      if (phase !== 'answering') return;

      const key = event.key.toLowerCase();

      if (question.format === 'true-false') {
        if (key === 'v') {
          event.preventDefault();
          onAnswer({ format: 'true-false', value: true });
        } else if (key === 'f') {
          event.preventDefault();
          onAnswer({ format: 'true-false', value: false });
        }
        return;
      }

      const index =
        CHOICE_KEYS.indexOf(key) >= 0 ? CHOICE_KEYS.indexOf(key) : CHOICE_LETTERS.indexOf(key);
      const choice = index >= 0 ? question.choices[index] : undefined;
      if (choice) {
        event.preventDefault();
        onAnswer({ format: 'multiple-choice', choiceId: choice.id });
      }
    }

    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [question, phase, onAnswer, onNext]);
}
