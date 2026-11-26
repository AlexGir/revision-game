import type {
  AchievementRepository,
  AttemptRepository,
  PreferencesRepository,
  ProfileRepository,
  ProgressRepositories,
  SessionRepository,
} from '@/core/ports/repositories';
import type {
  AchievementRecord,
  AttemptRecord,
  PreferencesRecord,
  ProfileRecord,
  SessionRecord,
} from '@/core/types';
import { createPreferences, createProfile } from '@/core/types';

/**
 * Dépôts en mémoire : la même implémentation des ports, sans navigateur.
 *
 * Ils servent aux tests des règles métier (`progress-service`), ce qui permet
 * de vérifier XP, série et succès sans IndexedDB ni DOM. Ils documentent aussi
 * le contrat attendu de tout nouvel adaptateur, HTTP compris.
 */

export interface MemoryStore {
  profiles: Map<string, ProfileRecord>;
  preferences: Map<string, PreferencesRecord>;
  sessions: SessionRecord[];
  attempts: AttemptRecord[];
  achievements: AchievementRecord[];
}

export function createMemoryStore(): MemoryStore {
  return {
    profiles: new Map(),
    preferences: new Map(),
    sessions: [],
    attempts: [],
    achievements: [],
  };
}

export function createMemoryRepositories(store: MemoryStore = createMemoryStore()): {
  store: MemoryStore;
  profiles: ProfileRepository;
  preferences: PreferencesRepository;
  sessions: SessionRepository;
  attempts: AttemptRepository;
  achievements: AchievementRepository;
  progress: ProgressRepositories;
} {
  const profiles: ProfileRepository = {
    get(profileId) {
      const existing = store.profiles.get(profileId);
      if (existing) return Promise.resolve(existing);
      const profile = createProfile(profileId);
      store.profiles.set(profileId, profile);
      return Promise.resolve(profile);
    },
    save(profile) {
      store.profiles.set(profile.id, profile);
      return Promise.resolve();
    },
  };

  const preferences: PreferencesRepository = {
    get(profileId) {
      const existing = store.preferences.get(profileId);
      if (existing) return Promise.resolve(existing);
      const created = createPreferences(profileId);
      store.preferences.set(profileId, created);
      return Promise.resolve(created);
    },
    save(next) {
      store.preferences.set(next.profileId, next);
      return Promise.resolve();
    },
  };

  const sessions: SessionRepository = {
    save(session) {
      const index = store.sessions.findIndex((candidate) => candidate.id === session.id);
      if (index >= 0) {
        store.sessions[index] = session;
      } else {
        store.sessions.push(session);
      }
      return Promise.resolve();
    },
    listRecent(profileId, limit) {
      return Promise.resolve(
        store.sessions
          .filter((session) => session.profileId === profileId)
          .sort((a, b) => b.endedAt.localeCompare(a.endedAt))
          .slice(0, limit),
      );
    },
    count(profileId) {
      return Promise.resolve(
        store.sessions.filter((session) => session.profileId === profileId).length,
      );
    },
  };

  const attempts: AttemptRepository = {
    saveMany(records) {
      store.attempts.push(...records);
      return Promise.resolve();
    },
    listByProfile(profileId) {
      return Promise.resolve(store.attempts.filter((a) => a.profileId === profileId));
    },
    listBySubject(profileId, subjectId) {
      return Promise.resolve(
        store.attempts.filter((a) => a.profileId === profileId && a.subjectId === subjectId),
      );
    },
  };

  const achievements: AchievementRepository = {
    listUnlocked(profileId) {
      return Promise.resolve(store.achievements.filter((a) => a.profileId === profileId));
    },
    unlock(profileId, achievementId, unlockedAt) {
      const exists = store.achievements.some(
        (a) => a.profileId === profileId && a.achievementId === achievementId,
      );
      if (!exists) {
        store.achievements.push({ profileId, achievementId, unlockedAt });
      }
      return Promise.resolve();
    },
  };

  return {
    store,
    profiles,
    preferences,
    sessions,
    attempts,
    achievements,
    progress: { profiles, sessions, attempts, achievements },
  };
}
