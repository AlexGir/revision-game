import type { ReactNode } from 'react';

/**
 * Pastille monospace : difficulté, catégorie, nombre de questions, XP.
 *
 * Reprend la voix `.eyebrow` du design system plutôt que d'inventer un
 * troisième style de petit texte.
 */

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'danger';

const TONES: Record<BadgeTone, string> = {
  neutral: 'border-border text-muted',
  accent: 'border-accent-text text-accent-text dark:border-accent dark:text-accent',
  success: 'border-success text-success',
  danger: 'border-danger text-danger',
};

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`eyebrow inline-flex items-center rounded-full border px-2.5 py-1 ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
