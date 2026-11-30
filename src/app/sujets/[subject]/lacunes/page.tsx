import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { subjects } from '@/content/catalog';
import { ProgressProvider } from '@/features/progress-context';
import { ReviewSession } from '@/components/session/review-session';

/**
 * Session ciblée sur les lacunes d'un sujet.
 *
 * Route statique à côté de `/sujets/[subject]/[mode]` : Next donne la
 * priorité au segment littéral, et le mode ciblé ne figure pas parmi les
 * modes proposés à l'écran 2, puisqu'on n'y entre pas par choix.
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
  return { title: subject ? `Lacunes · ${subject.name}` : 'Lacunes' };
}

export default async function ReviewPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject: subjectId } = await params;
  const subject = subjects.find((candidate) => candidate.id === subjectId);
  if (!subject) notFound();

  return (
    <main id="content">
      <ProgressProvider>
        <ReviewSession subjectId={subject.id} subjectName={subject.name} />
      </ProgressProvider>
    </main>
  );
}
