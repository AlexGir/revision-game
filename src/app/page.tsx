import { groupByCategory, subjects } from '@/content/catalog';
import { questionCount } from '@/content/catalog';
import { Container } from '@/components/ui/container';
import { Section } from '@/components/ui/section';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { SubjectCard } from '@/components/subject/subject-card';

/**
 * Écran 1 : sélection du sujet.
 *
 * Composant serveur : le catalogue est statique, il n'y a rien à hydrater ici.
 * La progression par sujet, qui dépend des données locales du navigateur,
 * viendra se greffer sur les cartes en phase 4.
 */
export default function HomePage() {
  const groups = groupByCategory();
  const total = subjects.reduce((count, subject) => count + questionCount(subject), 0);

  return (
    <>
      <SiteHeader />

      <main id="content">
        <section className="grain py-14 sm:py-20">
          <Container>
            <p className="eyebrow text-accent-text dark:text-accent">Session du jour</p>
            <h1 className="display-lg mt-4 font-display">
              Entretenir ce que l&apos;on sait, une session courte à la fois.
            </h1>
            <p className="mt-5 max-w-2xl text-muted sm:text-lg">
              {total} questions réparties sur {subjects.length} sujets. Choisis un domaine, puis un
              mode de révision.
            </p>
          </Container>
        </section>

        {groups.map((group) => (
          <Section
            key={group.category}
            id={group.category}
            // Le label de la marge compte les sujets plutôt que de répéter le
            // titre : deux fois le même mot n'apporte rien au lecteur.
            eyebrow={`${group.subjects.length} sujet${group.subjects.length > 1 ? 's' : ''}`}
            title={group.label}
          >
            <ul>
              {group.subjects.map((subject) => (
                <SubjectCard key={subject.id} subject={subject} />
              ))}
            </ul>
          </Section>
        ))}
      </main>

      <SiteFooter />
    </>
  );
}
