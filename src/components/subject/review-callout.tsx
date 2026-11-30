'use client';

import Link from 'next/link';
import { useWeakConcepts } from '@/features/use-weak-concepts';

/**
 * Proposition de session ciblée, sur la page d'un sujet.
 *
 * Elle n'apparaît que s'il y a vraiment quelque chose à revoir : un bouton
 * « révise tes lacunes » affiché en permanence, et vide une fois sur deux,
 * cesse d'être lu. Les notions concernées sont nommées, parce qu'une
 * proposition qui dit ce qu'elle contient se refuse ou s'accepte en
 * connaissance de cause.
 */
export function ReviewCallout({ subjectId }: { subjectId: string }) {
  const { concepts } = useWeakConcepts(subjectId);

  if (concepts.length === 0) return null;

  const named = concepts.slice(0, 3);
  const rest = concepts.length - named.length;

  return (
    <Link
      href={`/sujets/${subjectId}/lacunes`}
      className="animate-fade-up group mt-6 flex flex-col border-l-2 border-accent bg-surface px-5 py-4 transition-colors hover:bg-bg"
    >
      <span className="eyebrow text-accent-text dark:text-accent">
        {concepts.length} notion{concepts.length > 1 ? 's' : ''} à revoir
      </span>

      <span className="mt-2 font-display text-lg">Réviser tes lacunes</span>

      <span className="mt-1 text-sm text-muted">
        {named.map((concept) => concept.name).join(', ')}
        {rest > 0 ? `, et ${rest} autre${rest > 1 ? 's' : ''}` : ''}.
      </span>

      <span
        aria-hidden="true"
        className="mt-3 text-accent-text transition-transform duration-300 group-hover:translate-x-1.5 dark:text-accent"
      >
        →
      </span>
    </Link>
  );
}
