import type {
  AchievementRepository,
  AttemptRepository,
  BackupRepository,
  PreferencesRepository,
  ProfileRepository,
  SessionRepository,
  UserDataBackup,
} from '@/core/ports/repositories';
import type { AttemptRecord, PreferencesRecord, ProfileRecord, SessionRecord } from '@/core/types';
import { createPreferences, createProfile } from '@/core/types';
import { openDatabase, SCHEMA_VERSION } from './db';

/**
 * Implémentation IndexedDB des ports de `core/ports/repositories.ts`.
 *
 * Tout ce qui est spécifique au stockage est ici : noms de magasins, index,
 * bornes de clés composites. `core/` n'en voit rien.
 */

export const idbProfileRepository: ProfileRepository = {
  async get(profileId) {
    const db = await openDatabase();
    const existing = await db.get('profiles', profileId);
    if (existing) return existing;

    // Première visite : on crée le profil et on le persiste tout de suite,
    // pour que la série et les XP aient un support dès la première session.
    const profile = createProfile(profileId);
    await db.put('profiles', profile);
    return profile;
  },

  async save(profile: ProfileRecord) {
    const db = await openDatabase();
    await db.put('profiles', profile);
  },
};

export const idbPreferencesRepository: PreferencesRepository = {
  async get(profileId) {
    const db = await openDatabase();
    const existing = await db.get('preferences', profileId);
    if (existing) return existing;
    const preferences = createPreferences(profileId);
    await db.put('preferences', preferences);
    return preferences;
  },

  async save(preferences: PreferencesRecord) {
    const db = await openDatabase();
    await db.put('preferences', preferences);
  },
};

export const idbAttemptRepository: AttemptRepository = {
  async saveMany(attempts: AttemptRecord[]) {
    if (attempts.length === 0) return;
    const db = await openDatabase();
    // Une seule transaction : les réponses d'une session sont écrites
    // ensemble ou pas du tout.
    const tx = db.transaction('attempts', 'readwrite');
    await Promise.all([...attempts.map((attempt) => tx.store.put(attempt)), tx.done]);
  },

  async listByProfile(profileId) {
    const db = await openDatabase();
    return db.getAllFromIndex('attempts', 'by-profile', profileId);
  },

  async listBySubject(profileId, subjectId) {
    const db = await openDatabase();
    return db.getAllFromIndex('attempts', 'by-profile-subject', [profileId, subjectId]);
  },
};

export const idbSessionRepository: SessionRepository = {
  async save(session: SessionRecord) {
    const db = await openDatabase();
    await db.put('sessions', session);
  },

  async listRecent(profileId, limit) {
    const db = await openDatabase();
    // L'index composite [profileId, endedAt] est trié par date croissante :
    // on le parcourt à l'envers depuis la borne haute du profil.
    const range = IDBKeyRange.bound([profileId, ''], [profileId, '￿']);
    const sessions: SessionRecord[] = [];
    let cursor = await db
      .transaction('sessions')
      .store.index('by-profile-ended')
      .openCursor(range, 'prev');
    while (cursor && sessions.length < limit) {
      sessions.push(cursor.value);
      cursor = await cursor.continue();
    }
    return sessions;
  },

  async count(profileId) {
    const db = await openDatabase();
    return db.countFromIndex('sessions', 'by-profile', profileId);
  },
};

export const idbAchievementRepository: AchievementRepository = {
  async listUnlocked(profileId) {
    const db = await openDatabase();
    return db.getAllFromIndex('achievements', 'by-profile', profileId);
  },

  async unlock(profileId, achievementId, unlockedAt) {
    const db = await openDatabase();
    // Clé composite : réécrire un succès déjà débloqué est sans effet de bord.
    await db.put('achievements', { profileId, achievementId, unlockedAt });
  },
};

export const idbBackupRepository: BackupRepository = {
  async export(profileId) {
    const [profile, preferences, sessions, attempts, achievements] = await Promise.all([
      idbProfileRepository.get(profileId),
      idbPreferencesRepository.get(profileId),
      (await openDatabase()).getAllFromIndex('sessions', 'by-profile', profileId),
      idbAttemptRepository.listByProfile(profileId),
      idbAchievementRepository.listUnlocked(profileId),
    ]);

    return {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      profile,
      preferences,
      sessions,
      attempts,
      achievements,
    };
  },

  async import(backup: UserDataBackup) {
    if (backup.schemaVersion > SCHEMA_VERSION) {
      throw new Error(
        `Sauvegarde produite par une version plus récente de l'application (${backup.schemaVersion})`,
      );
    }

    const db = await openDatabase();
    const tx = db.transaction(
      ['profiles', 'preferences', 'sessions', 'attempts', 'achievements'],
      'readwrite',
    );

    await Promise.all([
      tx.objectStore('profiles').put(backup.profile),
      tx.objectStore('preferences').put(backup.preferences),
      ...backup.sessions.map((session) => tx.objectStore('sessions').put(session)),
      ...backup.attempts.map((attempt) => tx.objectStore('attempts').put(attempt)),
      ...backup.achievements.map((achievement) => tx.objectStore('achievements').put(achievement)),
      tx.done,
    ]);
  },
};
