'use client';

import { subjects } from '@/content/catalog';
import { weakConcepts, type ConceptStats } from '@/core/stats/concepts';
import { useProgress, type ProgressStatus } from './progress-context';

/**
 * Les notions à revoir, prêtes à afficher.
 *
 * Le calcul vit dans `core/stats/concepts.ts` ; ce hook ne fait que le
 * brancher sur la progression chargée et rattacher à chaque notion son
 * libellé et le nom de son sujet, qui vivent dans le catalogue.
 */

export interface WeakConcept extends ConceptStats {
  /** Libellé lisible, par exemple « Contre-pression ». */
  name: string;
  subjectName: string;
}

function decorate(stats: ConceptStats[]): WeakConcept[] {
  return stats.flatMap((concept) => {
    const subject = subjects.find((candidate) => candidate.id === concept.subjectId);
    const definition = subject?.concepts.find((entry) => entry.id === concept.conceptId);
    // Une notion retirée du catalogue n'a plus de libellé : on la laisse de
    // côté plutôt que d'afficher son identifiant technique.
    if (!subject || !definition) return [];
    return [{ ...concept, name: definition.name, subjectName: subject.name }];
  });
}

export function useWeakConcepts(subjectId?: string): {
  status: ProgressStatus;
  concepts: WeakConcept[];
} {
  const { status, snapshot } = useProgress();

  if (status !== 'ready' || !snapshot) return { status, concepts: [] };

  return {
    status,
    concepts: decorate(weakConcepts(snapshot.concepts, subjectId ? { subjectId } : {})),
  };
}
