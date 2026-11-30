import { describe, expect, it } from 'vitest';
import { createMemoryRepositories } from '@/storage/memory/repositories';
import { loadProgress, subjectProgress } from './progress-snapshot';
import type { AttemptRecord, SessionRecord } from './types';

function attempt(overrides: Partial<AttemptRecord>): AttemptRecord {
  return {
    id: crypto.randomUUID?.() ?? Math.random().toString(36),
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

function session(overrides: Partial<SessionRecord>): SessionRecord {
  return {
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
    ...overrides,
  };
}

const COUNTS = { javascript: 16, spanish: 6 };

describe('loadProgress', () => {
  it('rend un instantané vide avant la première session, sans planter', async () => {
    const repositories = createMemoryRepositories();

    const snapshot = await loadProgress(repositories.progress, {
      profileId: 'local',
      today: '2026-11-26',
      questionCountBySubject: COUNTS,
      conceptOf: () => undefined,
    });

    expect(snapshot.profile.xpTotal).toBe(0);
    expect(snapshot.level.level).toBe(1);
    expect(snapshot.streak).toBe(0);
    expect(snapshot.stats.answered).toBe(0);
    expect(snapshot.unlocked).toEqual([]);
    expect(snapshot.recentSessions).toEqual([]);
  });

  it('agrège les réponses et compte les sessions depuis le dépôt', async () => {
    const repositories = createMemoryRepositories();
    await repositories.attempts.saveMany([
      attempt({ questionId: 'js.basics.001', correct: true }),
      attempt({ questionId: 'js.basics.002', correct: false }),
      attempt({ subjectId: 'spanish', questionId: 'es.vocabulary.001', correct: true }),
    ]);
    await repositories.sessions.save(session({ id: 's1' }));
    await repositories.sessions.save(session({ id: 's2' }));

    const snapshot = await loadProgress(repositories.progress, {
      profileId: 'local',
      today: '2026-11-26',
      questionCountBySubject: COUNTS,
      conceptOf: () => undefined,
    });

    expect(snapshot.stats.answered).toBe(3);
    expect(snapshot.stats.accuracy).toBe(67);
    expect(snapshot.stats.sessionCount).toBe(2);
    expect(snapshot.mastery.javascript).toBeCloseTo(1 / 16);
  });

  it('remet la série à zéro quand le dernier jour est trop ancien', async () => {
    const repositories = createMemoryRepositories();
    await repositories.profiles.save({
      id: 'local',
      xpTotal: 300,
      streak: { current: 5, best: 9, lastActiveDay: '2026-11-20' },
    });

    const snapshot = await loadProgress(repositories.progress, {
      profileId: 'local',
      today: '2026-11-26',
      questionCountBySubject: COUNTS,
      conceptOf: () => undefined,
    });

    // La base garde encore 5 : c'est l'affichage qui doit dire la vérité du
    // jour, sans attendre qu'une session vienne réécrire la valeur.
    expect(snapshot.streak).toBe(0);
    expect(snapshot.bestStreak).toBe(9);
    expect(snapshot.level.level).toBe(3);
  });

  it('garde la série du jour et celle de la veille', async () => {
    const repositories = createMemoryRepositories();
    await repositories.profiles.save({
      id: 'local',
      xpTotal: 0,
      streak: { current: 4, best: 4, lastActiveDay: '2026-11-25' },
    });

    const snapshot = await loadProgress(repositories.progress, {
      profileId: 'local',
      today: '2026-11-26',
      questionCountBySubject: COUNTS,
      conceptOf: () => undefined,
    });

    expect(snapshot.streak).toBe(4);
  });

  it('résout les succès débloqués, les plus récents en premier', async () => {
    const repositories = createMemoryRepositories();
    await repositories.achievements.unlock('local', 'first-session', '2026-11-20T10:00:00.000Z');
    await repositories.achievements.unlock('local', 'correct-10', '2026-11-26T10:00:00.000Z');
    // Succès disparu du catalogue : il doit être ignoré, pas faire planter.
    await repositories.achievements.unlock('local', 'succes-fantome', '2026-11-26T11:00:00.000Z');

    const snapshot = await loadProgress(repositories.progress, {
      profileId: 'local',
      today: '2026-11-26',
      questionCountBySubject: COUNTS,
      conceptOf: () => undefined,
    });

    expect(snapshot.unlocked.map((entry) => entry.definition.id)).toEqual([
      'correct-10',
      'first-session',
    ]);
  });

  it("limite l'historique de sessions", async () => {
    const repositories = createMemoryRepositories();
    for (let i = 0; i < 5; i += 1) {
      await repositories.sessions.save(
        session({ id: `s${i}`, endedAt: `2026-11-2${i}T10:00:00.000Z` }),
      );
    }

    const snapshot = await loadProgress(repositories.progress, {
      profileId: 'local',
      today: '2026-11-26',
      questionCountBySubject: COUNTS,
      conceptOf: () => undefined,
      historyLength: 3,
    });

    expect(snapshot.recentSessions).toHaveLength(3);
    expect(snapshot.recentSessions[0]?.id).toBe('s4');
  });
});

describe('subjectProgress', () => {
  it('rapporte les questions réussies au total du sujet', async () => {
    const repositories = createMemoryRepositories();
    await repositories.attempts.saveMany([
      attempt({ questionId: 'js.basics.001', correct: true }),
      attempt({ questionId: 'js.basics.001', correct: true }),
      attempt({ questionId: 'js.basics.002', correct: false }),
    ]);

    const snapshot = await loadProgress(repositories.progress, {
      profileId: 'local',
      today: '2026-11-26',
      questionCountBySubject: COUNTS,
      conceptOf: () => undefined,
    });

    expect(subjectProgress(snapshot, 'javascript', 4)).toEqual({
      solved: 1,
      total: 4,
      percent: 25,
      accuracy: 67,
      answered: 3,
    });
  });

  it('rend une progression vide pour un sujet jamais révisé', async () => {
    const repositories = createMemoryRepositories();
    const snapshot = await loadProgress(repositories.progress, {
      profileId: 'local',
      today: '2026-11-26',
      questionCountBySubject: COUNTS,
      conceptOf: () => undefined,
    });

    expect(subjectProgress(snapshot, 'spanish', 6)).toEqual({
      solved: 0,
      total: 6,
      percent: 0,
      accuracy: null,
      answered: 0,
    });
  });
});
