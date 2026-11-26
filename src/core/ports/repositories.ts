import type { Question, QuestionFilter, Subject } from '@/content/types';
import type {
  AchievementRecord,
  AttemptRecord,
  PreferencesRecord,
  ProfileRecord,
  QuestionRef,
  SessionRecord,
} from '../types';

/**
 * Ports de persistance : des interfaces, et rien d'autre.
 *
 * `core/` ne connaît que ce fichier. IndexedDB, un `localStorage` ou une API
 * HTTP sont des détails d'implémentation qui vivent dans `src/storage/`, et
 * les remplacer ne touche pas une ligne de logique métier. C'est aussi ce qui
 * rend les règles testables sans navigateur : `storage/memory` implémente les
 * mêmes interfaces.
 *
 * Toutes les méthodes utilisateur prennent un `profileId` explicite. Le
 * multi-utilisateur consistera à passer autre chose que `'local'`.
 */

/** Contenus pédagogiques. Synchrone aujourd'hui (modules compilés), asynchrone le jour d'une API. */
export interface ContentRepository {
  listSubjects(): Subject[];
  getSubject(subjectId: string): Subject | undefined;
  /** Questions d'un sujet, aplaties avec leur chapitre. */
  listQuestions(subjectId: string, filter?: QuestionFilter): QuestionRef[];
  getQuestion(questionId: string): Question | undefined;
  /** Nombre de questions par sujet, pour la progression et la maîtrise. */
  questionCountBySubject(): Record<string, number>;
}

export interface AttemptRepository {
  saveMany(attempts: AttemptRecord[]): Promise<void>;
  listByProfile(profileId: string): Promise<AttemptRecord[]>;
  listBySubject(profileId: string, subjectId: string): Promise<AttemptRecord[]>;
}

export interface SessionRepository {
  save(session: SessionRecord): Promise<void>;
  /** Les plus récentes d'abord. */
  listRecent(profileId: string, limit: number): Promise<SessionRecord[]>;
  count(profileId: string): Promise<number>;
}

export interface ProfileRepository {
  /** Crée et renvoie un profil vierge si aucun n'existe. */
  get(profileId: string): Promise<ProfileRecord>;
  save(profile: ProfileRecord): Promise<void>;
}

export interface AchievementRepository {
  listUnlocked(profileId: string): Promise<AchievementRecord[]>;
  unlock(profileId: string, achievementId: string, unlockedAt: string): Promise<void>;
}

export interface PreferencesRepository {
  get(profileId: string): Promise<PreferencesRecord>;
  save(preferences: PreferencesRecord): Promise<void>;
}

/** Les quatre dépôts dont une fin de session a besoin. */
export interface ProgressRepositories {
  attempts: AttemptRepository;
  sessions: SessionRepository;
  profiles: ProfileRepository;
  achievements: AchievementRepository;
}

/** Sauvegarde et restauration complètes des données utilisateur. */
export interface BackupRepository {
  export(profileId: string): Promise<UserDataBackup>;
  import(backup: UserDataBackup): Promise<void>;
}

export interface UserDataBackup {
  /** Version du schéma de stockage qui a produit l'export. */
  schemaVersion: number;
  exportedAt: string;
  profile: ProfileRecord;
  preferences: PreferencesRecord;
  sessions: SessionRecord[];
  attempts: AttemptRecord[];
  achievements: AchievementRecord[];
}
