import type { ProgressRepositories } from '@/core/ports/repositories';
import { staticContentRepository } from './content-repository';
import {
  idbAchievementRepository,
  idbAttemptRepository,
  idbBackupRepository,
  idbPreferencesRepository,
  idbProfileRepository,
  idbSessionRepository,
} from './idb/repositories';

/**
 * Point d'entrée unique du stockage : l'interface consomme ceci, jamais un
 * module `idb/*` directement. Changer d'adaptateur (HTTP le jour d'un
 * backend) se fait ici, en un endroit.
 */

export const content = staticContentRepository;

export const progressRepositories: ProgressRepositories = {
  profiles: idbProfileRepository,
  sessions: idbSessionRepository,
  attempts: idbAttemptRepository,
  achievements: idbAchievementRepository,
};

export const preferences = idbPreferencesRepository;
export const backup = idbBackupRepository;

export { StorageUnavailableError } from './idb/db';
