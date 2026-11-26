import { describe, expect, it } from 'vitest';
import { BackupFormatError, parseBackup } from './backup-schema';
import type { UserDataBackup } from './ports/repositories';

const valid: UserDataBackup = {
  schemaVersion: 1,
  exportedAt: '2026-11-26T20:00:00.000Z',
  profile: {
    id: 'local',
    xpTotal: 340,
    streak: { current: 3, best: 9, lastActiveDay: '2026-11-26' },
  },
  preferences: { profileId: 'local', sessionLength: 10 },
  sessions: [
    {
      id: 's1',
      profileId: 'local',
      subjectId: 'javascript',
      mode: 'quiz',
      startedAt: '2026-11-26T19:50:00.000Z',
      endedAt: '2026-11-26T19:56:00.000Z',
      questionIds: ['js.basics.001'],
      correctCount: 1,
      totalCount: 1,
      xpEarned: 30,
    },
  ],
  attempts: [
    {
      id: 'a1',
      profileId: 'local',
      sessionId: 's1',
      questionId: 'js.basics.001',
      questionRevision: 1,
      subjectId: 'javascript',
      chapterId: 'basics',
      correct: true,
      answeredAt: '2026-11-26T19:51:00.000Z',
      durationMs: 4200,
    },
  ],
  achievements: [
    { profileId: 'local', achievementId: 'first-session', unlockedAt: '2026-11-26T19:56:00.000Z' },
  ],
};

describe('parseBackup', () => {
  it('accepte une sauvegarde complète', () => {
    expect(parseBackup(structuredClone(valid))).toEqual(valid);
  });

  it('accepte une série jamais commencée', () => {
    const data = structuredClone(valid);
    data.profile.streak.lastActiveDay = null;
    expect(parseBackup(data).profile.streak.lastActiveDay).toBeNull();
  });

  it('ignore les clés inconnues plutôt que de refuser le fichier', () => {
    const data = { ...structuredClone(valid), futurChamp: 'valeur' };
    expect(parseBackup(data)).toEqual(valid);
  });

  it('refuse un objet qui ne ressemble pas à une sauvegarde', () => {
    // Message générique : la personne s'est trompée de fichier, lui signaler
    // un champ manquant ne l'aiderait pas.
    expect(() => parseBackup({ hello: 'world' })).toThrowError(/pas une sauvegarde/);
    expect(() => parseBackup(null)).toThrowError(BackupFormatError);
    expect(() => parseBackup('{}')).toThrowError(BackupFormatError);
  });

  it('nomme le champ fautif dans son message', () => {
    const data = structuredClone(valid);
    // @ts-expect-error on simule un fichier abîmé
    data.profile.xpTotal = 'beaucoup';

    expect(() => parseBackup(data)).toThrowError(/profile\.xpTotal/);
  });

  it('refuse un jour de série mal formé', () => {
    const data = structuredClone(valid);
    data.profile.streak.lastActiveDay = '26/11/2026';
    expect(() => parseBackup(data)).toThrowError(/AAAA-MM-JJ/);
  });

  it('refuse un mode de session inconnu', () => {
    const data = structuredClone(valid);
    // @ts-expect-error on simule un fichier produit par une autre application
    data.sessions[0].mode = 'flashcards';
    expect(() => parseBackup(data)).toThrowError(BackupFormatError);
  });

  it('accepte une tentative sans durée mesurée', () => {
    const data = structuredClone(valid);
    delete data.attempts[0]?.durationMs;
    expect(parseBackup(data).attempts[0]?.durationMs).toBeUndefined();
  });
});
