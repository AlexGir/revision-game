'use client';

import Link from 'next/link';
import { useWeakConcepts } from '@/features/use-weak-concepts';
import { ProgressBar } from '@/components/ui/progress-bar';

/**
 * Les notions fragiles, tous sujets confondus.
 *
 * Classées de la plus fragile à la moins fragile, chacune menant à une
 * session ciblée sur son sujet. C'est la lecture la plus actionnable de la
 * page : elle ne dit pas seulement comment on va, elle dit quoi réviser.
 */
export function WeakConcepts() {
  const { concepts } = useWeakConcepts();

  if (concepts.length === 0) {
    return (
      <p className="text-muted">
        Aucune notion en dessous du seuil. Une notion est signalée après au moins deux réponses,
        quand moins de 70 % sont justes.
      </p>
    );
  }

  return (
    <ul>
      {concepts.map((concept) => (
        <li key={concept.conceptId} className="border-t border-border py-4 first:border-t-0">
          <Link href={`/sujets/${concept.subjectId}/lacunes`} className="group block">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="font-display text-lg group-hover:text-accent-text dark:group-hover:text-accent">
                {concept.name}{' '}
                {/* L'espace compte : sans lui, le nom accessible du lien colle
                    la notion au sujet, « Faux amisEspagnol ». */}
                <span className="eyebrow ml-3 text-muted">{concept.subjectName}</span>
              </p>
              <p className="numeral text-sm text-muted">
                {concept.correct} / {concept.answered} réussies · {concept.accuracy} %
              </p>
            </div>

            <ProgressBar
              value={concept.correct}
              max={concept.answered}
              label={`${concept.name} : ${concept.accuracy} % de bonnes réponses`}
              className="mt-3"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
