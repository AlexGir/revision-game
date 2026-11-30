import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { subjects } from '@/content/catalog';
import { staticContentRepository } from '@/storage/content-repository';
import { MODES } from '@/lib/modes';
import { Badge } from '@/components/ui/badge';
import { Container } from '@/components/ui/container';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { ProgressProvider } from '@/features/progress-context';
import { ReviewCallout } from '@/components/subject/review-callout';
import { SessionLengthPicker } from '@/components/subject/session-length-picker';

/**
 * Écran 2 : choix du mode de révision.
 *
 * Composant serveur : le catalogue est statique. Le dépôt de contenu est
 * importé directement plutôt que par `@/storage`, qui tirerait l'adaptateur
 * IndexedDB dans un rendu serveur qui n'en a aucun usage.
 *
 * Un mode sans question est affiché désactivé plutôt que masqué : une option
 * qui disparaît sans explication laisse croire à un bug, alors qu'un chapitre
 * manquant est juste un contenu à écrire.
 */

export function generateStaticParams() {
  return subjects.map((subject) => ({ subject: subject.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject: subjectId } = await params;
  const subject = subjects.find((candidate) => candidate.id === subjectId);
  return { title: subject?.name ?? 'Sujet' };
}

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject: subjectId } = await params;
  const subject = subjects.find((candidate) => candidate.id === subjectId);
  if (!subject) notFound();

  const modes = MODES.map((mode) => ({
    ...mode,
    count: staticContentRepository.listQuestions(subject.id, { formats: [mode.format] }).length,
  }));

  return (
    <>
      <SiteHeader />

      <main id="content">
        <section className="py-12 sm:py-16">
          <Container>
            <Link href="/" className="eyebrow text-muted hover:text-fg">
              ← Tous les sujets
            </Link>
            <h1 className="display-lg mt-5 font-display">{subject.name}</h1>
            <p className="mt-4 max-w-2xl text-muted sm:text-lg">{subject.description}</p>
          </Container>
        </section>

        <section aria-labelledby="modes-title" className="rule-strong py-10 sm:py-14">
          <Container>
            <h2 id="modes-title" className="eyebrow text-muted">
              Mode de révision
            </h2>

            <ul className="stagger mt-6 grid gap-4 sm:grid-cols-2">
              {modes.map((mode) => (
                <li key={mode.slug} className="animate-fade-up">
                  {mode.count > 0 ? (
                    <Link
                      href={`/sujets/${subject.id}/${mode.slug}`}
                      className="group flex h-full flex-col border-2 border-border px-5 py-6 transition-colors hover:border-rule hover:bg-surface"
                    >
                      <span className="display-sm font-display">{mode.label}</span>
                      <span className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                        {mode.description}
                      </span>
                      <span className="mt-5 flex items-center justify-between">
                        <Badge>{`${mode.count} questions`}</Badge>
                        <span
                          aria-hidden="true"
                          className="text-accent-text transition-transform duration-300 group-hover:translate-x-1.5 dark:text-accent"
                        >
                          →
                        </span>
                      </span>
                    </Link>
                  ) : (
                    <div className="flex h-full flex-col border-2 border-dashed border-border px-5 py-6 opacity-60">
                      <span className="display-sm font-display">{mode.label}</span>
                      <span className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                        Pas encore de question dans ce format pour ce sujet.
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>

            {/*
              L'îlot client : les lacunes dépendent de l'historique, qui vit
              dans le navigateur. Il ne rend rien tant qu'il n'y a rien à
              revoir.
            */}
            <ProgressProvider>
              <ReviewCallout subjectId={subject.id} />
            </ProgressProvider>

            <div className="mt-10">
              <SessionLengthPicker />
            </div>
          </Container>
        </section>

        <section aria-labelledby="chapters-title" className="rule-strong py-10">
          <Container>
            <h2 id="chapters-title" className="eyebrow text-muted">
              Chapitres
            </h2>
            <ul className="mt-6">
              {subject.chapters.map((chapter) => (
                <li
                  key={chapter.id}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-border py-5 first:border-t-0"
                >
                  <div className="min-w-0">
                    <h3 className="font-display text-lg">{chapter.name}</h3>
                    {chapter.description ? (
                      <p className="mt-1 text-sm text-muted">{chapter.description}</p>
                    ) : null}
                  </div>
                  <Badge>{`${chapter.questions.length} questions`}</Badge>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
