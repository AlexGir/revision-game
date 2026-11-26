import type { ReactNode } from 'react';

/** Centre le contenu avec la largeur maximale et le padding du site. */
export function Container({
  children,
  className = '',
  narrow = false,
}: {
  children: ReactNode;
  className?: string;
  /** Colonne de lecture plus étroite, pour un texte long ou une question. */
  narrow?: boolean;
}) {
  const maxWidth = narrow ? 'max-w-3xl' : 'max-w-5xl';
  return <div className={`mx-auto w-full ${maxWidth} px-6 ${className}`}>{children}</div>;
}
