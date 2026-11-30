import { z } from 'zod';
import type { UserDataBackup } from './ports/repositories';

/**
 * Schéma du fichier de sauvegarde des données utilisateur.
 *
 * C'est la seule frontière de l'application où des données arrivent de
 * l'extérieur : un fichier choisi dans un explorateur, qui peut être
 * n'importe quoi. Zod s'applique donc ici au runtime, contrairement aux
 * contenus pédagogiques qui sont compilés et validés en CI.
 *
 * Les clés inconnues sont ignorées plutôt que refusées : une sauvegarde
 * produite par une version plus récente mais compatible doit pouvoir être
 * relue. Une version de schéma supérieure, elle, est rejetée par le dépôt.
 */

const isoDate = z.string().datetime({ offset: true }).or(z.string().datetime());
const localDayString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'jour attendu au format AAAA-MM-JJ');

export const profileRecordSchema = z.object({
  id: z.string().min(1),
  xpTotal: z.number().int().min(0),
  streak: z.object({
    current: z.number().int().min(0),
    best: z.number().int().min(0),
    lastActiveDay: localDayString.nullable(),
  }),
});

export const preferencesRecordSchema = z.object({
  profileId: z.string().min(1),
  sessionLength: z.number().int().positive(),
});

export const sessionRecordSchema = z.object({
  id: z.string().min(1),
  profileId: z.string().min(1),
  subjectId: z.string().min(1),
  mode: z.enum(['quiz', 'true-false', 'review']),
  startedAt: isoDate,
  endedAt: isoDate,
  questionIds: z.array(z.string().min(1)),
  correctCount: z.number().int().min(0),
  totalCount: z.number().int().min(0),
  xpEarned: z.number().int().min(0),
});

export const attemptRecordSchema = z.object({
  id: z.string().min(1),
  profileId: z.string().min(1),
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  questionRevision: z.number().int().positive(),
  subjectId: z.string().min(1),
  chapterId: z.string().min(1),
  correct: z.boolean(),
  answeredAt: isoDate,
  durationMs: z.number().int().min(0).optional(),
});

export const achievementRecordSchema = z.object({
  profileId: z.string().min(1),
  achievementId: z.string().min(1),
  unlockedAt: isoDate,
});

export const userDataBackupSchema = z.object({
  schemaVersion: z.number().int().positive(),
  exportedAt: isoDate,
  profile: profileRecordSchema,
  preferences: preferencesRecordSchema,
  sessions: z.array(sessionRecordSchema),
  attempts: z.array(attemptRecordSchema),
  achievements: z.array(achievementRecordSchema),
});

export class BackupFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BackupFormatError';
  }
}

/**
 * Lit un fichier de sauvegarde et le valide, ou lève une erreur dont le
 * message est affichable tel quel : l'utilisateur doit comprendre ce qui ne
 * va pas dans son fichier, pas lire une trace Zod.
 */
/**
 * Un fichier sans les deux clés racines n'est pas une sauvegarde abîmée,
 * c'est un autre fichier : le message le dit ainsi, au lieu de signaler un
 * champ manquant à quelqu'un qui s'est trompé de fichier.
 */
function looksLikeBackup(value: unknown): boolean {
  return (
    typeof value === 'object' && value !== null && 'schemaVersion' in value && 'profile' in value
  );
}

export function parseBackup(value: unknown): UserDataBackup {
  const result = userDataBackupSchema.safeParse(value);
  if (result.success) return result.data;

  if (!looksLikeBackup(value)) {
    throw new BackupFormatError("Ce fichier n'est pas une sauvegarde de l'application");
  }

  const first = result.error.issues[0];
  const path = first?.path.join('.') ?? '';
  throw new BackupFormatError(
    `Fichier de sauvegarde invalide : ${first?.message ?? 'format inattendu'}${
      path ? ` (${path})` : ''
    }`,
  );
}
