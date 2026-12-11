import type { Metadata } from 'next';
import Link from 'next/link';
import { groupByCategory, questionCount, subjects } from '@/content/catalog';
import { Badge } from '@/components/ui/badge';
import { Container } from '@/components/ui/container';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

/**
 * Relecture des contenus : lire les questions et leur bonne réponse à plat,
 * sans jouer de session.
 *
 * Une page de l'application plutôt qu'un script d'export : les contenus sont
 * déjà là, les composants de rendu aussi, et la relecture se fait aussi bien
 * depuis un téléphone. Le coût est une page de plus, entièrement statique.
 *
 * Volontairement hors indexation : elle n'intéresse personne d'autre, et une
 * page qui donne toutes les réponses n'a rien à faire dans un moteur de
 * recherche.
 */

export const metadata: Metadata = {
  title: 'Relecture des contenus',
  robots: { index: false, follow: false },
};

export default function ProofreadIndexPage() {
  const total = subjects.reduce((somme, subject) => somme + questionCount(subject), 0);
  const groupes = groupByCategory();

  return (
    <>
      <SiteHeader />

      <main id="content">
        <section className="py-12 sm:py-16">
          <Container>
            <p className="eyebrow text-muted">Relecture</p>
            <h1 className="display-lg mt-5 font-display">Vérifier les contenus</h1>
            <p className="mt-4 max-w-2xl text-muted sm:text-lg">
              {`${total} questions, leur bonne réponse en évidence et leur correction repliée. Un sujet par page : rien n'est mélangé, et le lien est partageable.`}
            </p>
          </Container>
        </section>

        {groupes.map((groupe) => (
          <section
            key={groupe.category}
            aria-labelledby={`${groupe.category}-title`}
            className="rule-strong py-10"
          >
            <Container>
              <h2 id={`${groupe.category}-title`} className="eyebrow text-muted">
                {groupe.label}
              </h2>

              <ul className="mt-6">
                {groupe.subjects.map((subject) => (
                  <li key={subject.id} className="border-t border-border first:border-t-0">
                    <Link
                      href={`/relecture/${subject.id}`}
                      className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 py-5 transition-colors hover:bg-surface"
                    >
                      <span className="min-w-0">
                        <span className="font-display text-lg">{subject.name}</span>
                        <span className="mt-1 block text-sm text-muted">{subject.description}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <Badge>{`${questionCount(subject)} questions`}</Badge>
                        <Badge>{`${subject.concepts.length} notions`}</Badge>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Container>
          </section>
        ))}
      </main>

      <SiteFooter />
    </>
  );
}
