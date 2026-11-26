import { notFound } from 'next/navigation';
import Link from 'next/link';
import { subjects } from '@/content/catalog';
import { Badge } from '@/components/ui/badge';
import { Container } from '@/components/ui/container';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

/**
 * Écran 2 : détail d'un sujet.
 *
 * État de la phase 2 : la page existe, elle lit le catalogue et affiche les
 * chapitres. Le choix du mode (quiz, vrai ou faux) et le lancement d'une
 * session arrivent en phase 3, avec les écrans de question et de correction.
 */

export function generateStaticParams() {
  return subjects.map((subject) => ({ subject: subject.id }));
}

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject: subjectId } = await params;
  const subject = subjects.find((candidate) => candidate.id === subjectId);
  if (!subject) notFound();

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

        <section className="rule-strong py-10">
          <Container>
            <h2 className="eyebrow text-muted">Chapitres</h2>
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
