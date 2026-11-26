import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AchievementRecord,
  AttemptRecord,
  PreferencesRecord,
  ProfileRecord,
  SessionRecord,
} from '@/core/types';

/**
 * Base IndexedDB locale : schéma, version et migrations.
 *
 * Pourquoi IndexedDB et pas `localStorage` : le volume n'est pas borné (une
 * ligne par réponse), il faut des index (par profil, par sujet) et surtout un
 * mécanisme de migration. `onupgradeneeded` en fournit un nativement, ce qui
 * évite d'écrire un versionnage maison par-dessus des chaînes JSON.
 *
 * Pourquoi la dépendance `idb` (1,3 ko) plutôt que l'API nue : elle promisifie
 * les requêtes et surveille la fin réelle des transactions, ce qui supprime la
 * classe de bugs la plus courante d'IndexedDB (une transaction qui se referme
 * pendant qu'on l'utilise encore). Le typage `DBSchema` fait le reste.
 */

export const DB_NAME = 'revision-game';

/**
 * Version du schéma de stockage. À incrémenter en ajoutant un cas dans le
 * `switch` de `upgrade` ci-dessous, jamais en modifiant un cas existant : un
 * navigateur peut arriver depuis n'importe quelle version précédente.
 */
export const SCHEMA_VERSION = 1;

export interface RevisionDbSchema extends DBSchema {
  profiles: { key: string; value: ProfileRecord };
  preferences: { key: string; value: PreferencesRecord };
  sessions: {
    key: string;
    value: SessionRecord;
    indexes: { 'by-profile': string; 'by-profile-ended': [string, string] };
  };
  attempts: {
    key: string;
    value: AttemptRecord;
    indexes: { 'by-profile': string; 'by-profile-subject': [string, string] };
  };
  achievements: {
    key: [string, string];
    value: AchievementRecord;
    indexes: { 'by-profile': string };
  };
}

export type RevisionDb = IDBPDatabase<RevisionDbSchema>;

/** IndexedDB n'existe pas au rendu serveur, ni en navigation privée stricte. */
export class StorageUnavailableError extends Error {
  constructor(cause?: unknown) {
    super("Le stockage local n'est pas disponible dans ce navigateur");
    this.name = 'StorageUnavailableError';
    this.cause = cause;
  }
}

let connection: Promise<RevisionDb> | null = null;

export function openDatabase(): Promise<RevisionDb> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new StorageUnavailableError());
  }

  connection ??= openDB<RevisionDbSchema>(DB_NAME, SCHEMA_VERSION, {
    upgrade(db, oldVersion) {
      // Pas de `break` : un navigateur qui arrive de la version 1 doit
      // traverser toutes les étapes suivantes dans l'ordre.
      switch (oldVersion) {
        case 0: {
          db.createObjectStore('profiles', { keyPath: 'id' });
          db.createObjectStore('preferences', { keyPath: 'profileId' });

          const sessions = db.createObjectStore('sessions', { keyPath: 'id' });
          sessions.createIndex('by-profile', 'profileId');
          sessions.createIndex('by-profile-ended', ['profileId', 'endedAt']);

          const attempts = db.createObjectStore('attempts', { keyPath: 'id' });
          attempts.createIndex('by-profile', 'profileId');
          attempts.createIndex('by-profile-subject', ['profileId', 'subjectId']);

          const achievements = db.createObjectStore('achievements', {
            keyPath: ['profileId', 'achievementId'],
          });
          achievements.createIndex('by-profile', 'profileId');
        }
      }
    },
    blocked() {
      // Un autre onglet garde une version plus ancienne ouverte.
      console.warn('Mise à jour du stockage bloquée par un autre onglet.');
    },
  }).catch((error: unknown) => {
    connection = null;
    throw new StorageUnavailableError(error);
  });

  return connection;
}

/** Ferme la connexion mise en cache. Utile aux tests et à un import de données. */
export async function closeDatabase(): Promise<void> {
  if (!connection) return;
  const db = await connection.catch(() => null);
  db?.close();
  connection = null;
}
