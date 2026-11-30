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

/**
 * Le mode ciblé n'est pas une carte de l'écran 2 : on n'y entre pas par choix
 * mais parce que des notions sont fragiles. Il a donc un libellé et une
 * adresse, sans figurer dans `MODES`.
 */
export const REVIEW_SLUG = 'lacunes';

export const MODE_LABELS: Record<RevisionMode, string> = {
  quiz: 'Quiz',
  'true-false': 'Vrai ou faux',
  review: 'Lacunes',
};

export function modeFromSlug(slug: string): ModeMeta | undefined {
  return MODES.find((mode) => mode.slug === slug);
}

export function slugForMode(mode: RevisionMode): string {
  if (mode === 'review') return REVIEW_SLUG;
  return MODES.find((candidate) => candidate.mode === mode)?.slug ?? 'quiz';
}
