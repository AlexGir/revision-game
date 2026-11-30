import { describe, expect, it } from 'vitest';
import type { AttemptRecord } from '../types';
import { aggregateConcepts, weakConcepts } from './concepts';

let counter = 0;

function attempt(questionId: string, correct: boolean, overrides: Partial<AttemptRecord> = {}) {
  counter += 1;
  return {
    id: `a${counter}`,
    profileId: 'local',
    sessionId: 's1',
    questionId,
    questionRevision: 1,
    subjectId: 'nodejs',
    chapterId: 'event-loop',
    correct,
    answeredAt: `2026-11-${String(10 + counter).padStart(2, '0')}T10:00:00.000Z`,
    ...overrides,
  } satisfies AttemptRecord;
}

/** Deux questions par notion, comme dans le catalogue réel. */
const CONCEPTS: Record<string, string> = {
  'node.event-loop.001': 'node.phases',
  'node.event-loop.002': 'node.phases',
  'node.streams.001': 'node.backpressure',
  'node.streams.002': 'node.backpressure',
  'es.vocabulary.001': 'es.ser-estar',
};

const conceptOf = (questionId: string) => CONCEPTS[questionId];

describe('aggregateConcepts', () => {
  it('rassemble les réponses des questions qui partagent une notion', () => {
    const stats = aggregateConcepts(
      [
        attempt('node.event-loop.001', true),
        attempt('node.event-loop.002', false),
        attempt('node.event-loop.001', false),
      ],
      conceptOf,
    );

    expect(stats).toHaveLength(1);
    expect(stats[0]).toMatchObject({
      conceptId: 'node.phases',
      answered: 3,
      correct: 1,
      accuracy: 33,
      questionsSeen: 2,
    });
  });

  it('retient la réponse la plus récente', () => {
    const stats = aggregateConcepts(
      [
        attempt('node.streams.001', true, { answeredAt: '2026-11-20T10:00:00.000Z' }),
        attempt('node.streams.002', true, { answeredAt: '2026-11-28T10:00:00.000Z' }),
        attempt('node.streams.001', true, { answeredAt: '2026-11-24T10:00:00.000Z' }),
      ],
      conceptOf,
    );

    expect(stats[0]?.lastAnsweredAt).toBe('2026-11-28T10:00:00.000Z');
  });

  it('ignore les réponses dont la question a quitté le catalogue', () => {
    const stats = aggregateConcepts(
      [attempt('node.phases.supprimee', false), attempt('node.event-loop.001', true)],
      conceptOf,
    );

    expect(stats.map((concept) => concept.conceptId)).toEqual(['node.phases']);
  });

  it('ne rend rien sur un historique vide', () => {
    expect(aggregateConcepts([], conceptOf)).toEqual([]);
  });
});

describe('weakConcepts', () => {
  const stats = aggregateConcepts(
    [
      // node.phases : 1 sur 4, la plus fragile
      attempt('node.event-loop.001', false),
      attempt('node.event-loop.001', false),
      attempt('node.event-loop.002', false),
      attempt('node.event-loop.002', true),
      // node.backpressure : 1 sur 2, fragile aussi
      attempt('node.streams.001', false),
      attempt('node.streams.002', true),
      // es.ser-estar : 2 sur 2, acquise
      attempt('es.vocabulary.001', true, { subjectId: 'spanish' }),
      attempt('es.vocabulary.001', true, { subjectId: 'spanish' }),
    ],
    conceptOf,
  );

  it('classe les notions de la plus fragile à la moins fragile', () => {
    expect(weakConcepts(stats).map((concept) => concept.conceptId)).toEqual([
      'node.phases',
      'node.backpressure',
    ]);
  });

  it('écarte les notions acquises', () => {
    expect(weakConcepts(stats).map((concept) => concept.conceptId)).not.toContain('es.ser-estar');
  });

  it('ne juge pas une notion sur une seule réponse', () => {
    const uneSeule = aggregateConcepts([attempt('node.streams.001', false)], conceptOf);
    expect(weakConcepts(uneSeule)).toEqual([]);
    // Une erreur isolée peut être une faute d'inattention ; deux non.
    expect(weakConcepts(uneSeule, { minAnswered: 1 })).toHaveLength(1);
  });

  it('se limite à un sujet quand on le demande', () => {
    expect(weakConcepts(stats, { subjectId: 'spanish' })).toEqual([]);
    expect(weakConcepts(stats, { subjectId: 'nodejs' })).toHaveLength(2);
  });

  it('accepte un seuil de réussite différent', () => {
    // À 40 %, seule la notion à 25 % reste fragile.
    expect(weakConcepts(stats, { maxAccuracy: 40 }).map((c) => c.conceptId)).toEqual([
      'node.phases',
    ]);
  });

  it('départage deux notions de même taux par le nombre de réponses', () => {
    const egalite = aggregateConcepts(
      [
        attempt('node.event-loop.001', false),
        attempt('node.event-loop.002', false),
        attempt('node.streams.001', false),
        attempt('node.streams.002', false),
        attempt('node.streams.001', false),
        attempt('node.streams.002', false),
      ],
      conceptOf,
    );

    expect(weakConcepts(egalite).map((c) => c.conceptId)).toEqual([
      'node.backpressure',
      'node.phases',
    ]);
  });
});
