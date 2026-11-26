import { describe, expect, it } from 'vitest';
import type { AttemptRecord, SessionRecord } from '../types';
import { aggregate, masteryBySubject } from './aggregate';

let attemptId = 0;

function attempt(overrides: Partial<AttemptRecord>): AttemptRecord {
  attemptId += 1;
  return {
    id: `attempt-${attemptId}`,
    profileId: 'local',
    sessionId: 's1',
    questionId: 'js.basics.001',
    questionRevision: 1,
    subjectId: 'javascript',
    chapterId: 'basics',
    correct: true,
    answeredAt: '2026-11-26T10:00:00.000Z',
    ...overrides,
  };
}

const sessions: SessionRecord[] = [
  {
    id: 's1',
    profileId: 'local',
    subjectId: 'javascript',
    mode: 'quiz',
    startedAt: '2026-11-26T10:00:00.000Z',
    endedAt: '2026-11-26T10:05:00.000Z',
    questionIds: ['js.basics.001'],
    correctCount: 1,
    totalCount: 1,
    xpEarned: 30,
  },
];

describe('aggregate', () => {
  it('ne compte rien sur un historique vide', () => {
    expect(aggregate({ attempts: [], sessions: [] })).toEqual({
      answered: 0,
      correct: 0,
      accuracy: 0,
      sessionCount: 0,
      bySubject: [],
    });
  });

  it('calcule le taux de réussite global', () => {
    const stats = aggregate({
      attempts: [
        attempt({ questionId: 'js.basics.001', correct: true }),
        attempt({ questionId: 'js.basics.002', correct: false }),
        attempt({ questionId: 'js.basics.003', correct: true }),
      ],
      sessions,
    });

    expect(stats.answered).toBe(3);
    expect(stats.correct).toBe(2);
    expect(stats.accuracy).toBe(67);
    expect(stats.sessionCount).toBe(1);
  });

  it('sépare les sujets et distingue questions vues et questions réussies', () => {
    const stats = aggregate({
      attempts: [
        attempt({ questionId: 'js.basics.001', correct: false }),
        // Même question, revue et réussie : deux réponses, une seule question.
        attempt({ questionId: 'js.basics.001', correct: true }),
        attempt({ subjectId: 'spanish', questionId: 'es.vocabulary.001', correct: true }),
      ],
      sessions,
    });

    const javascript = stats.bySubject.find((s) => s.subjectId === 'javascript');
    expect(javascript).toEqual({
      subjectId: 'javascript',
      answered: 2,
      correct: 1,
      accuracy: 50,
      questionsSeen: 1,
      questionsCorrect: 1,
    });
    expect(stats.bySubject).toHaveLength(2);
  });

  it('trie les sujets du plus travaillé au moins travaillé', () => {
    const stats = aggregate({
      attempts: [
        attempt({ subjectId: 'spanish', questionId: 'es.vocabulary.001' }),
        attempt({ subjectId: 'spanish', questionId: 'es.vocabulary.002' }),
        attempt({ questionId: 'js.basics.001' }),
      ],
      sessions: [],
    });
    expect(stats.bySubject.map((s) => s.subjectId)).toEqual(['spanish', 'javascript']);
  });
});

describe('masteryBySubject', () => {
  it('rapporte les questions réussies au total du sujet', () => {
    const mastery = masteryBySubject(
      [
        attempt({ questionId: 'js.basics.001', correct: true }),
        attempt({ questionId: 'js.basics.002', correct: true }),
        attempt({ questionId: 'js.basics.003', correct: false }),
      ],
      { javascript: 4, spanish: 6 },
    );

    expect(mastery.javascript).toBe(0.5);
    expect(mastery.spanish).toBe(0);
  });

  it('ne compte une question réussie deux fois que pour une', () => {
    const mastery = masteryBySubject(
      [
        attempt({ questionId: 'js.basics.001', correct: true }),
        attempt({ questionId: 'js.basics.001', correct: true }),
      ],
      { javascript: 2 },
    );
    expect(mastery.javascript).toBe(0.5);
  });

  it('ignore un sujet sans question', () => {
    expect(masteryBySubject([], { javascript: 0 })).toEqual({});
  });
});
