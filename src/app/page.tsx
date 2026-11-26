import { groupByCategory, questionCount, subjects } from '@/content/catalog';
import { ProgressProvider } from '@/features/progress-context';
import { Container } from '@/components/ui/container';
import { Section } from '@/components/ui/section';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { ProgressBanner } from '@/components/stats/progress-banner';
import { SubjectCard } from '@/components/subject/subject-card';

/**
 * Écran 1 : sélection du sujet.
 *
 * Le catalogue est statique, donc rendu côté serveur. La progression, elle,
 * vit dans le navigateur : `ProgressProvider` la charge une fois pour toute la
 * page, et les îlots clients (le bandeau de niveau, la ligne de progression
 * sur chaque carte) la lisent sans rouvrir le stockage chacun de leur côté.
 */
export default function HomePage() {
  const groups = groupByCategory();
  const total = subjects.reduce((count, subject) => count + questionCount(subject), 0);

  return (
    <>
      <SiteHeader />

      <main id="content">
        <ProgressProvider>
          <section className="grain py-14 sm:py-20">
            <Container>
              <p className="eyebrow text-accent-text dark:text-accent">Session du jour</p>
              <h1 className="display-lg mt-4 font-display">
                Entretenir ce que l&apos;on sait, une session courte à la fois.
              </h1>
              <p className="mt-5 max-w-2xl text-muted sm:text-lg">
                {total} questions réparties sur {subjects.length} sujets. Choisis un domaine, puis
                un mode de révision.
              </p>

              <ProgressBanner />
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
        </ProgressProvider>
      </main>

      <SiteFooter />
    </>
  );
}
