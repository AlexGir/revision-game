import { describe, expect, it } from 'vitest';
import { createMemoryRepositories } from '@/storage/memory/repositories';
import { completeSession } from './progress-service';
import { createSession, sessionReducer, type SessionState } from './quiz/session';
import { mcQuestion, ref } from './test-support';
import { XP_RULES } from './gamification/xp';

/**
 * Le cas d'usage complet, testé sans navigateur ni DOM : les dépôts en
 * mémoire implémentent les mêmes ports que l'adaptateur IndexedDB.
 */

function playSession(answers: boolean[], sessionId = 'session-1'): SessionState {
  const questions = answers.map((_, index) =>
    ref(mcQuestion(`js.basics.${String(index + 1).padStart(3, '0')}`, { correctChoiceId: 'a' })),
  );

  let state = createSession({
    id: sessionId,
    profileId: 'local',
    subjectId: 'javascript',
    mode: 'quiz',
    questions,
    startedAt: '2026-11-26T10:00:00.000Z',
  });

  answers.forEach((correct, index) => {
    state = sessionReducer(state, {
      type: 'answer',
      answer: { format: 'multiple-choice', choiceId: correct ? 'a' : 'b' },
      at: `2026-11-26T10:0${index}:05.000Z`,
    });
    state = sessionReducer(state, { type: 'next', at: `2026-11-26T10:0${index}:06.000Z` });
  });

  return state;
}

function ids(): () => string {
  let n = 0;
  return () => {
    n += 1;
    return `attempt-${n}`;
  };
}

describe('completeSession', () => {
  it('enregistre les réponses, la session et les XP', async () => {
    const repositories = createMemoryRepositories();
    const outcome = await completeSession(repositories.progress, {
      session: playSession([true, true, false]),
      endedAt: '2026-11-26T10:05:00.000Z',
      today: '2026-11-26',
      questionCountBySubject: { javascript: 16 },
      newId: ids(),
    });

    expect(repositories.store.attempts).toHaveLength(3);
    expect(repositories.store.sessions).toHaveLength(1);
    expect(outcome.summary.correctCount).toBe(2);
    expect(outcome.xp.total).toBe(
      2 * XP_RULES.correctAnswer + XP_RULES.sessionCompleted + XP_RULES.streakDay,
    );
    expect(outcome.profile.xpTotal).toBe(outcome.xp.total);
  });

  it('garde la révision de chaque question répondue', async () => {
    const repositories = createMemoryRepositories();
    await completeSession(repositories.progress, {
      session: playSession([true]),
      endedAt: '2026-11-26T10:05:00.000Z',
      today: '2026-11-26',
      questionCountBySubject: { javascript: 16 },
      newId: ids(),
    });

    expect(repositories.store.attempts[0]).toMatchObject({
      questionId: 'js.basics.001',
      questionRevision: 1,
      subjectId: 'javascript',
      chapterId: 'basics',
      correct: true,
    });
  });

  it('fait monter la série au premier jeu du jour, et pas au second', async () => {
    const repositories = createMemoryRepositories();
    const common = {
      endedAt: '2026-11-26T10:05:00.000Z',
      today: '2026-11-26',
      questionCountBySubject: { javascript: 16 },
      newId: ids(),
    };

    const first = await completeSession(repositories.progress, {
      ...common,
      session: playSession([true], 'session-1'),
    });
    const second = await completeSession(repositories.progress, {
      ...common,
      session: playSession([true], 'session-2'),
    });

    expect(first.streak.current).toBe(1);
    expect(first.streakAdvanced).toBe(true);
    expect(second.streak.current).toBe(1);
    expect(second.streakAdvanced).toBe(false);
    expect(second.xp.lines.map((line) => line.label)).not.toContain('Série du jour');
  });

  it('débloque la première session et le sans-faute, une seule fois', async () => {
    const repositories = createMemoryRepositories();
    const common = {
      endedAt: '2026-11-26T10:05:00.000Z',
      today: '2026-11-26',
      questionCountBySubject: { javascript: 16 },
      newId: ids(),
    };

    const first = await completeSession(repositories.progress, {
      ...common,
      session: playSession([true, true], 'session-1'),
    });
    expect(first.unlockedAchievements.map((a) => a.id)).toEqual(
      expect.arrayContaining(['first-session', 'perfect-session']),
    );

    const second = await completeSession(repositories.progress, {
      ...common,
      session: playSession([true, true], 'session-2'),
    });
    expect(second.unlockedAchievements).toEqual([]);
  });

  it('fait monter de niveau et rapporte le niveau avant et après', async () => {
    const repositories = createMemoryRepositories();
    await repositories.profiles.save({
      id: 'local',
      xpTotal: 95,
      streak: { current: 0, best: 0, lastActiveDay: null },
    });

    const outcome = await completeSession(repositories.progress, {
      session: playSession([true]),
      endedAt: '2026-11-26T10:05:00.000Z',
      today: '2026-11-26',
      questionCountBySubject: { javascript: 16 },
      newId: ids(),
    });

    expect(outcome.levelBefore.level).toBe(1);
    expect(outcome.levelAfter.level).toBeGreaterThan(1);
  });

  it('débloque la maîtrise quand 80 % des questions du sujet sont réussies', async () => {
    const repositories = createMemoryRepositories();
    const outcome = await completeSession(repositories.progress, {
      session: playSession([true, true, true, true]),
      endedAt: '2026-11-26T10:05:00.000Z',
      today: '2026-11-26',
      // Quatre questions réussies sur un sujet qui en compte cinq : 80 %.
      questionCountBySubject: { javascript: 5 },
      newId: ids(),
    });

    expect(outcome.unlockedAchievements.map((a) => a.id)).toContain('subject-mastery');
  });
});
