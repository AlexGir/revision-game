import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { questionCount, subjects } from '@/content/catalog';
import { Badge } from '@/components/ui/badge';
import { Container } from '@/components/ui/container';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { QuestionSheet } from '@/components/proofread/question-sheet';

/**
 * Relecture d'un sujet : ses chapitres, ses questions, leur bonne réponse.
 *
 * Composant serveur et page statique, comme le reste du catalogue : aucune
 * interaction, donc aucun JavaScript à envoyer pour l'afficher.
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
  return {
    title: `Relecture · ${subject?.name ?? 'Sujet'}`,
    robots: { index: false, follow: false },
  };
}

export default async function ProofreadSubjectPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: subjectId } = await params;
  const subject = subjects.find((candidate) => candidate.id === subjectId);
  if (!subject) notFound();

  // Le nom lisible d'une notion, pour ne pas afficher un identifiant brut sur
  // chaque fiche. Une notion inconnue est déjà refusée par le test du
  // catalogue, donc le repli ne sert qu'à ne pas planter le rendu.
  const conceptNames = new Map(subject.concepts.map((concept) => [concept.id, concept.name]));

  return (
    <>
      <SiteHeader />

      <main id="content">
        <section className="py-12 sm:py-14">
          <Container>
            <Link href="/relecture" className="eyebrow text-muted hover:text-fg">
              ← Tous les sujets à relire
            </Link>
            <h1 className="display-lg mt-5 font-display">{subject.name}</h1>
            <p className="mt-4 max-w-2xl text-muted sm:text-lg">{subject.description}</p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Badge>{`${questionCount(subject)} questions`}</Badge>
              <Badge>{`${subject.chapters.length} chapitres`}</Badge>
              <Badge>{`${subject.concepts.length} notions`}</Badge>
              <Badge tone="accent">{`version ${subject.version}`}</Badge>
            </div>

            <nav aria-label="Chapitres" className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
              {subject.chapters.map((chapter) => (
                <a
                  key={chapter.id}
                  href={`#${chapter.id}`}
                  className="eyebrow text-accent-text hover:underline dark:text-accent"
                >
                  {chapter.name}
                </a>
              ))}
            </nav>
          </Container>
        </section>

        {subject.chapters.map((chapter) => (
          <section
            key={chapter.id}
            id={chapter.id}
            aria-labelledby={`${chapter.id}-title`}
            className="rule-strong scroll-mt-20 py-10"
          >
            <Container>
              <h2 id={`${chapter.id}-title`} className="display-sm font-display">
                {chapter.name}
              </h2>
              {chapter.description ? (
                <p className="mt-2 text-sm text-muted">{chapter.description}</p>
              ) : null}

              <div className="mt-6">
                {chapter.questions.map((question) => (
                  <QuestionSheet
                    key={question.id}
                    question={question}
                    conceptName={conceptNames.get(question.concept) ?? question.concept}
                  />
                ))}
              </div>
            </Container>
          </section>
        ))}
      </main>

      <SiteFooter />
    </>
  );
}
