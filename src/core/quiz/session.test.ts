import { describe, expect, it } from 'vitest';
import { mcQuestion, ref, tfQuestion } from '../test-support';
import { createSession, currentEntry, sessionReducer, summarize } from './session';
import type { SessionState } from './session';

function start(): SessionState {
  return createSession({
    id: 'session-1',
    profileId: 'local',
    subjectId: 'javascript',
    mode: 'quiz',
    questions: [ref(mcQuestion('q1', { correctChoiceId: 'a' })), ref(tfQuestion('q2'))],
    startedAt: '2026-11-26T10:00:00.000Z',
  });
}

describe('createSession', () => {
  it('commence sur la première question, en attente de réponse', () => {
    const state = start();
    expect(state.currentIndex).toBe(0);
    expect(state.phase).toBe('answering');
    expect(state.entries).toHaveLength(2);
    expect(currentEntry(state).ref.question.id).toBe('q1');
  });

  it('refuse une session sans question', () => {
    expect(() =>
      createSession({
        id: 's',
        profileId: 'local',
        subjectId: 'javascript',
        mode: 'quiz',
        questions: [],
        startedAt: '2026-11-26T10:00:00.000Z',
      }),
    ).toThrowError();
  });
});

describe('sessionReducer', () => {
  it('corrige la réponse et passe en phase de correction', () => {
    const state = sessionReducer(start(), {
      type: 'answer',
      answer: { format: 'multiple-choice', choiceId: 'a' },
      at: '2026-11-26T10:00:05.000Z',
    });

    expect(state.phase).toBe('feedback');
    expect(state.entries[0]?.correct).toBe(true);
    expect(state.entries[0]?.durationMs).toBe(5000);
  });

  it('ignore une deuxième réponse à la même question', () => {
    const answered = sessionReducer(start(), {
      type: 'answer',
      answer: { format: 'multiple-choice', choiceId: 'a' },
      at: '2026-11-26T10:00:05.000Z',
    });
    const again = sessionReducer(answered, {
      type: 'answer',
      answer: { format: 'multiple-choice', choiceId: 'b' },
      at: '2026-11-26T10:00:06.000Z',
    });

    // Un double clic, ou un swipe suivi d'un clic, ne doit pas pouvoir
    // changer une réponse déjà corrigée.
    expect(again).toBe(answered);
  });

  it("ignore un passage à la suite tant qu'aucune réponse n'est donnée", () => {
    const state = start();
    expect(sessionReducer(state, { type: 'next', at: '2026-11-26T10:00:05.000Z' })).toBe(state);
  });

  it('avance à la question suivante et réarme le chronomètre', () => {
    const answered = sessionReducer(start(), {
      type: 'answer',
      answer: { format: 'multiple-choice', choiceId: 'b' },
      at: '2026-11-26T10:00:05.000Z',
    });
    const next = sessionReducer(answered, { type: 'next', at: '2026-11-26T10:00:06.000Z' });

    expect(next.currentIndex).toBe(1);
    expect(next.phase).toBe('answering');
    expect(next.questionShownAt).toBe('2026-11-26T10:00:06.000Z');
  });

  it('termine la session après la dernière question', () => {
    let state = start();
    state = sessionReducer(state, {
      type: 'answer',
      answer: { format: 'multiple-choice', choiceId: 'a' },
      at: '2026-11-26T10:00:05.000Z',
    });
    state = sessionReducer(state, { type: 'next', at: '2026-11-26T10:00:06.000Z' });
    state = sessionReducer(state, {
      type: 'answer',
      answer: { format: 'true-false', value: true },
      at: '2026-11-26T10:00:10.000Z',
    });
    state = sessionReducer(state, { type: 'next', at: '2026-11-26T10:00:11.000Z' });

    expect(state.phase).toBe('finished');
    expect(summarize(state)).toEqual({
      totalCount: 2,
      answeredCount: 2,
      correctCount: 2,
      accuracy: 100,
      perfect: true,
    });
  });
});

describe('summarize', () => {
  it('ne compte que les questions répondues', () => {
    const state = sessionReducer(start(), {
      type: 'answer',
      answer: { format: 'multiple-choice', choiceId: 'd' },
      at: '2026-11-26T10:00:05.000Z',
    });

    expect(summarize(state)).toEqual({
      totalCount: 2,
      answeredCount: 1,
      correctCount: 0,
      accuracy: 0,
      perfect: false,
    });
  });
});
