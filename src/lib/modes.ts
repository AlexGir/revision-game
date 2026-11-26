import type { QuestionFormat } from '@/content/types';
import type { RevisionMode } from '@/core/types';

/**
 * Correspondance entre les modes de révision et leurs adresses.
 *
 * Les URL sont en français (`/sujets/javascript/vrai-ou-faux`) alors que le
 * modèle parle `true-false` : le vocabulaire du domaine reste en anglais comme
 * le reste du code, et la traduction se fait à la frontière, ici.
 */

export interface ModeMeta {
  mode: RevisionMode;
  slug: string;
  label: string;
  description: string;
  format: QuestionFormat;
}

export const MODES: ModeMeta[] = [
  {
    mode: 'quiz',
    slug: 'quiz',
    label: 'Quiz',
    description: 'Quatre propositions, une seule bonne réponse, puis la correction détaillée.',
    format: 'multiple-choice',
  },
  {
    mode: 'true-false',
    slug: 'vrai-ou-faux',
    label: 'Vrai ou faux',
    description: 'Une affirmation à trancher. Sur mobile, un glissement suffit à répondre.',
    format: 'true-false',
  },
];

export function modeFromSlug(slug: string): ModeMeta | undefined {
  return MODES.find((mode) => mode.slug === slug);
}

export function slugForMode(mode: RevisionMode): string {
  return MODES.find((candidate) => candidate.mode === mode)?.slug ?? 'quiz';
}
