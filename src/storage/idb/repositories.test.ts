import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import type { AttemptRecord, SessionRecord } from '@/core/types';
import { closeDatabase, DB_NAME, SCHEMA_VERSION } from './db';
import {
  idbAchievementRepository,
  idbAttemptRepository,
  idbBackupRepository,
  idbPreferencesRepository,
  idbProfileRepository,
  idbSessionRepository,
} from './repositories';

/**
 * L'adaptateur IndexedDB, contre une vraie implémentation d'IndexedDB
 * (`fake-indexeddb`) et non contre des bouchons : ce qui doit être vérifié
 * ici, ce sont précisément les index, les clés composites et les
 * transactions, c'est-à-dire tout ce qu'un bouchon ne reproduirait pas.
 */

afterEach(async () => {
  await closeDatabase();
  await new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  });
});

function attempt(overrides: Partial<AttemptRecord> = {}): AttemptRecord {
  return {
    id: `a-${Math.random().toString(36).slice(2)}`,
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

function session(overrides: Partial<SessionRecord> = {}): SessionRecord {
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

describe('profil et préférences', () => {
  it('crée un profil vierge à la première lecture, puis le relit', async () => {
    const created = await idbProfileRepository.get('local');
    expect(created).toEqual({
      id: 'local',
      xpTotal: 0,
      streak: { current: 0, best: 0, lastActiveDay: null },
    });

    await idbProfileRepository.save({ ...created, xpTotal: 120 });
    expect((await idbProfileRepository.get('local')).xpTotal).toBe(120);
  });

  it('crée des préférences par défaut puis enregistre le choix', async () => {
    expect((await idbPreferencesRepository.get('local')).sessionLength).toBe(10);

    await idbPreferencesRepository.save({ profileId: 'local', sessionLength: 20 });
    expect((await idbPreferencesRepository.get('local')).sessionLength).toBe(20);
  });

  it('sépare deux profils, ce qui prépare le multi-utilisateur', async () => {
    await idbProfileRepository.save({
      id: 'autre',
      xpTotal: 999,
      streak: { current: 1, best: 1, lastActiveDay: '2026-11-26' },
    });

    expect((await idbProfileRepository.get('local')).xpTotal).toBe(0);
    expect((await idbProfileRepository.get('autre')).xpTotal).toBe(999);
  });
});

describe('réponses', () => {
  it('écrit un lot et le relit par profil', async () => {
    await idbAttemptRepository.saveMany([attempt(), attempt(), attempt()]);
    expect(await idbAttemptRepository.listByProfile('local')).toHaveLength(3);
  });

  it('ne fait rien sur un lot vide', async () => {
    await idbAttemptRepository.saveMany([]);
    expect(await idbAttemptRepository.listByProfile('local')).toEqual([]);
  });

  it('filtre par sujet avec la clé composite', async () => {
    await idbAttemptRepository.saveMany([
      attempt({ subjectId: 'javascript' }),
      attempt({ subjectId: 'javascript' }),
      attempt({ subjectId: 'spanish', questionId: 'es.vocabulary.001' }),
    ]);

    expect(await idbAttemptRepository.listBySubject('local', 'spanish')).toHaveLength(1);
    expect(await idbAttemptRepository.listBySubject('local', 'javascript')).toHaveLength(2);
    expect(await idbAttemptRepository.listBySubject('autre', 'javascript')).toEqual([]);
  });
});

describe('sessions', () => {
  it('compte les sessions du profil', async () => {
    await idbSessionRepository.save(session({ id: 's1' }));
    await idbSessionRepository.save(session({ id: 's2' }));
    await idbSessionRepository.save(session({ id: 's3', profileId: 'autre' }));

    expect(await idbSessionRepository.count('local')).toBe(2);
    expect(await idbSessionRepository.count('autre')).toBe(1);
  });

  it('rend les plus récentes en premier, dans la limite demandée', async () => {
    for (const day of ['20', '24', '22', '26']) {
      await idbSessionRepository.save(
        session({ id: `s-${day}`, endedAt: `2026-11-${day}T10:00:00.000Z` }),
      );
    }

    const recent = await idbSessionRepository.listRecent('local', 2);
    expect(recent.map((s) => s.id)).toEqual(['s-26', 's-24']);
  });

  it("ne mélange pas les profils dans l'historique", async () => {
    await idbSessionRepository.save(session({ id: 's1', endedAt: '2026-11-26T10:00:00.000Z' }));
    await idbSessionRepository.save(
      session({ id: 's2', profileId: 'autre', endedAt: '2026-11-27T10:00:00.000Z' }),
    );

    const recent = await idbSessionRepository.listRecent('local', 10);
    expect(recent.map((s) => s.id)).toEqual(['s1']);
  });
});

describe('succès', () => {
  it('débloque une fois, sans doublon malgré un second appel', async () => {
    await idbAchievementRepository.unlock('local', 'first-session', '2026-11-26T10:00:00.000Z');
    await idbAchievementRepository.unlock('local', 'first-session', '2026-11-27T10:00:00.000Z');

    const unlocked = await idbAchievementRepository.listUnlocked('local');
    expect(unlocked).toHaveLength(1);
    // La clé composite écrase : c'est la dernière date qui reste.
    expect(unlocked[0]?.unlockedAt).toBe('2026-11-27T10:00:00.000Z');
  });
});

describe('sauvegarde', () => {
  it('exporte tout ce qui appartient au profil', async () => {
    await idbProfileRepository.save({
      id: 'local',
      xpTotal: 90,
      streak: { current: 1, best: 1, lastActiveDay: '2026-11-26' },
    });
    await idbSessionRepository.save(session());
    await idbAttemptRepository.saveMany([attempt()]);
    await idbAchievementRepository.unlock('local', 'first-session', '2026-11-26T10:05:00.000Z');

    const data = await idbBackupRepository.export('local');

    expect(data.schemaVersion).toBe(SCHEMA_VERSION);
    expect(data.profile.xpTotal).toBe(90);
    expect(data.sessions).toHaveLength(1);
    expect(data.attempts).toHaveLength(1);
    expect(data.achievements).toHaveLength(1);
  });

  it('réimporte une sauvegarde dans une base vide', async () => {
    await idbProfileRepository.save({
      id: 'local',
      xpTotal: 90,
      streak: { current: 1, best: 1, lastActiveDay: '2026-11-26' },
    });
    await idbSessionRepository.save(session());
    await idbAttemptRepository.saveMany([attempt({ id: 'a1' })]);
    const data = await idbBackupRepository.export('local');

    await closeDatabase();
    await new Promise<void>((resolve) => {
      const request = indexedDB.deleteDatabase(DB_NAME);
      request.onsuccess = () => resolve();
      request.onerror = () => resolve();
    });

    await idbBackupRepository.import(data);

    expect((await idbProfileRepository.get('local')).xpTotal).toBe(90);
    expect(await idbSessionRepository.count('local')).toBe(1);
    expect(await idbAttemptRepository.listByProfile('local')).toHaveLength(1);
  });

  it('remplace les enregistrements de même identifiant et garde les autres', async () => {
    await idbAttemptRepository.saveMany([attempt({ id: 'a1', correct: false })]);
    const data = await idbBackupRepository.export('local');
    await idbAttemptRepository.saveMany([attempt({ id: 'a2', correct: true })]);

    await idbBackupRepository.import(data);

    const attempts = await idbAttemptRepository.listByProfile('local');
    expect(attempts).toHaveLength(2);
    expect(attempts.find((a) => a.id === 'a1')?.correct).toBe(false);
  });

  it('refuse une sauvegarde produite par une version plus récente', async () => {
    const data = await idbBackupRepository.export('local');

    await expect(
      idbBackupRepository.import({ ...data, schemaVersion: SCHEMA_VERSION + 1 }),
    ).rejects.toThrowError(/plus récente/);
  });
});
