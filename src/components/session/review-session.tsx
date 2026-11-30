'use client';

import Link from 'next/link';
import { useWeakConcepts } from '@/features/use-weak-concepts';
import { buttonStyles } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { RevisionSession } from './revision-session';

/**
 * Session ciblée sur les lacunes d'un sujet.
 *
 * Elle ne se choisit pas comme un mode : on y entre parce que des notions
 * sont fragiles. Le composant attend donc la progression, en déduit les
 * notions à revoir, et seulement ensuite lance une session qui ne pose
 * qu'elles. Les deux formats sont mélangés, puisqu'il s'agit de reprendre une
 * notion sous toutes les formes où elle a été posée.
 */
export function ReviewSession({
  subjectId,
  subjectName,
}: {
  subjectId: string;
  subjectName: string;
}) {
  const { status, concepts } = useWeakConcepts(subjectId);

  if (status === 'loading') {
    return (
      <Container narrow className="py-16">
        <p role="status" className="eyebrow text-muted">
          Recherche des notions à revoir…
        </p>
      </Container>
    );
  }

  if (concepts.length === 0) {
    return (
      <Container narrow className="py-16">
        <h1 className="display-md font-display">Rien à revoir pour l&apos;instant</h1>
        <p className="mt-4 max-w-xl text-muted">
          {status === 'unavailable'
            ? 'Ce navigateur bloque le stockage local : sans historique, les notions fragiles ne peuvent pas être identifiées.'
            : "Aucune notion de ce sujet n'est en dessous du seuil. Une notion est signalée après au moins deux réponses, quand moins de 70 % sont justes."}
        </p>
        <Link href={`/sujets/${subjectId}`} className={`${buttonStyles('primary', 'lg')} mt-8`}>
          Réviser {subjectName}
        </Link>
      </Container>
    );
  }

  return (
    <RevisionSession
      subjectId={subjectId}
      subjectName={subjectName}
      mode="review"
      concepts={concepts.map((concept) => concept.conceptId)}
    />
  );
}
