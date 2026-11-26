import { describe, expect, it } from 'vitest';
import { fakeRandom, mcQuestion, ref, tfQuestion } from '../test-support';
import { filterQuestions, selectQuestions, shuffle } from './selection';

const pool = [
  ref(mcQuestion('q1'), 'javascript', 'basics'),
  ref(tfQuestion('q2'), 'javascript', 'basics'),
  ref(mcQuestion('q3', { difficulty: 'advanced' }), 'javascript', 'promises'),
  ref(tfQuestion('q4', { difficulty: 'intermediate' }), 'javascript', 'promises'),
];

describe('filterQuestions', () => {
  it('ne garde que les formats demandés', () => {
    const result = filterQuestions(pool, { formats: ['true-false'] });
    expect(result.map((r) => r.question.id)).toEqual(['q2', 'q4']);
  });

  it('filtre par chapitre et par difficulté', () => {
    expect(filterQuestions(pool, { chapterIds: ['promises'] }).map((r) => r.question.id)).toEqual([
      'q3',
      'q4',
    ]);
    expect(filterQuestions(pool, { difficulties: ['advanced'] }).map((r) => r.question.id)).toEqual(
      ['q3'],
    );
  });

  it('combine les filtres', () => {
    const result = filterQuestions(pool, {
      formats: ['multiple-choice'],
      chapterIds: ['promises'],
    });
    expect(result.map((r) => r.question.id)).toEqual(['q3']);
  });

  it('renvoie tout sans filtre', () => {
    expect(filterQuestions(pool, {})).toHaveLength(4);
  });
});

describe('shuffle', () => {
  it("ne mute pas le tableau d'entrée", () => {
    const input = [1, 2, 3];
    shuffle(input, fakeRandom([0.9, 0.1, 0.5]));
    expect(input).toEqual([1, 2, 3]);
  });

  it('conserve tous les éléments', () => {
    const result = shuffle([1, 2, 3, 4, 5], fakeRandom([0.1, 0.7, 0.3, 0.9]));
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('est déterministe avec un hasard injecté', () => {
    const first = shuffle(['a', 'b', 'c', 'd'], fakeRandom([0.2, 0.8, 0.4]));
    const second = shuffle(['a', 'b', 'c', 'd'], fakeRandom([0.2, 0.8, 0.4]));
    expect(first).toEqual(second);
  });
});

describe('selectQuestions', () => {
  it('limite le nombre de questions', () => {
    const result = selectQuestions(pool, { limit: 2, random: fakeRandom([0.5]) });
    expect(result).toHaveLength(2);
  });

  it('renvoie moins que la limite si le vivier est plus petit', () => {
    const result = selectQuestions(pool, {
      limit: 10,
      formats: ['true-false'],
      random: fakeRandom([0.5]),
    });
    expect(result).toHaveLength(2);
  });

  it('ne répète jamais une question dans une session', () => {
    const result = selectQuestions(pool, { limit: 4, random: fakeRandom([0.3, 0.7, 0.1]) });
    const ids = result.map((r) => r.question.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('renvoie un tableau vide pour une limite nulle', () => {
    expect(selectQuestions(pool, { limit: 0 })).toEqual([]);
  });
});
