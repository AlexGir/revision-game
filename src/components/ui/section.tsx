import type { ReactNode } from 'react';
import { Container } from './container';

interface SectionProps {
  id: string;
  /** Petit label monospace au-dessus du titre, par exemple « DÉVELOPPEMENT ». */
  eyebrow?: string;
  title: string;
  lead?: string;
  children: ReactNode;
}

/**
 * Section de page avec un bloc de titre cohérent et une ancre de scroll.
 *
 * Le titre tient dans une grille éditoriale à deux colonnes sur grand écran
 * (label dans la marge, titre dans la mesure) et s'empile sous `lg`. Le filet
 * haut épais est le dispositif structurel principal de la mise en page.
 *
 * Reprise du portfolio, sans son retrait de 13,5rem : ici le contenu est une
 * liste de cartes, pas une colonne de prose.
 */
export function Section({ id, eyebrow, title, lead, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="rule-strong scroll-mt-20 py-12 sm:py-16"
    >
      <Container>
        <div className="grid gap-x-10 gap-y-3 lg:grid-cols-[10rem_minmax(0,1fr)]">
          {eyebrow ? (
            <p className="eyebrow pt-2 text-accent-text lg:text-right dark:text-accent">
              {eyebrow}
            </p>
          ) : (
            <span aria-hidden="true" />
          )}

          <div>
            <h2 id={`${id}-title`} className="display-md font-display">
              {title}
            </h2>
            {lead ? <p className="mt-3 max-w-2xl text-muted sm:text-lg">{lead}</p> : null}
          </div>
        </div>

        <div className="mt-8">{children}</div>
      </Container>
    </section>
  );
}
