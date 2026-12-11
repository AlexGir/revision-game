import type { Question } from '@/content/types';
import { Badge } from '@/components/ui/badge';
import { ContentBlocks } from '@/components/ui/content-blocks';
import { RichText } from '@/components/ui/rich-text';
import { CheckIcon } from '@/components/quiz/verdict-icon';

/**
 * Fiche de relecture d'une question : tout ce qu'il faut pour juger si elle
 * est juste, et rien de plus.
 *
 * Différence avec l'écran de session : la bonne réponse est montrée d'emblée.
 * C'est le but. L'énoncé et son contexte sont affichés en entier, parce qu'on
 * ne peut pas valider une réponse sans le code qu'elle commente ; la
 * correction est repliée, parce qu'on la lit seulement quand la réponse
 * surprend.
 *
 * Le `<details>` natif évite un état client, donc un composant client, donc
 * du JavaScript pour une page qui n'est que du texte.
 */

const DIFFICULTY_LABELS: Record<Question['difficulty'], string> = {
  beginner: 'débutant',
  intermediate: 'intermédiaire',
  advanced: 'avancé',
};

function Answer({ question }: { question: Question }) {
  if (question.format === 'true-false') {
    return (
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {[true, false].map((valeur) => {
          const correcte = question.answer === valeur;
          return (
            <li
              key={String(valeur)}
              className={`flex items-center gap-2 border-2 px-4 py-3 ${
                correcte ? 'border-success text-success' : 'border-border text-muted'
              }`}
            >
              {correcte ? <CheckIcon /> : <span aria-hidden="true" className="h-4 w-4" />}
              <span className="font-display text-lg">{valeur ? 'Vrai' : 'Faux'}</span>
              {correcte ? <span className="eyebrow ml-auto">Bonne réponse</span> : null}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="mt-4 grid gap-2">
      {question.choices.map((choice) => {
        const correcte = choice.id === question.correctChoiceId;
        return (
          <li
            key={choice.id}
            className={`flex items-start gap-3 border-2 px-4 py-3 ${
              correcte ? 'border-success' : 'border-border'
            }`}
          >
            <span
              className={`eyebrow mt-0.5 shrink-0 ${correcte ? 'text-success' : 'text-muted'}`}
              aria-hidden="true"
            >
              {choice.id.toUpperCase()}
            </span>
            <span className={`flex-1 leading-relaxed ${correcte ? '' : 'text-muted'}`}>
              <RichText>{choice.text}</RichText>
            </span>
            {correcte ? (
              <span className="flex shrink-0 items-center gap-1.5 text-success">
                <CheckIcon />
                <span className="eyebrow">Bonne réponse</span>
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function QuestionSheet({
  question,
  conceptName,
}: {
  question: Question;
  conceptName: string;
}) {
  return (
    <article className="border-t border-border py-8 first:border-t-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="eyebrow text-accent-text dark:text-accent">{question.id}</span>
        <Badge>{conceptName}</Badge>
        <Badge>{DIFFICULTY_LABELS[question.difficulty]}</Badge>
        <Badge>{question.format === 'multiple-choice' ? 'QCM' : 'vrai ou faux'}</Badge>
        {question.revision > 1 ? (
          <Badge tone="accent">{`révision ${question.revision}`}</Badge>
        ) : null}
      </div>

      <h3 className="mt-4 font-display text-lg leading-snug">
        <RichText>{question.prompt}</RichText>
      </h3>

      {question.context ? (
        <div className="mt-3 text-sm">
          <ContentBlocks blocks={question.context} />
        </div>
      ) : null}

      <Answer question={question} />

      <details className="mt-4 border-l-2 border-border pl-4">
        <summary className="eyebrow cursor-pointer text-muted hover:text-fg">Correction</summary>
        <div className="text-sm">
          <ContentBlocks blocks={question.explanation} />
        </div>
      </details>
    </article>
  );
}
