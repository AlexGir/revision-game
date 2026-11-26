import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { subjects } from '@/content/catalog';
import { MODES, modeFromSlug } from '@/lib/modes';
import { RevisionSession } from '@/components/session/revision-session';

/**
 * Écrans 3 à 5 : question, correction, fin de session.
 *
 * La page est un composant serveur qui valide l'adresse, puis délègue à un
 * composant client. Le tirage des questions, l'horodatage et les identifiants
 * ne peuvent pas être calculés au rendu serveur : ils seraient différents à
 * l'hydratation.
 *
 * Pas d'en-tête de site ici, volontairement : pendant une session, la seule
 * navigation utile est le retour au sujet, et elle est dans le bandeau de
 * progression.
 */

export function generateStaticParams() {
  return subjects.flatMap((subject) =>
    MODES.map((mode) => ({ subject: subject.id, mode: mode.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; mode: string }>;
}): Promise<Metadata> {
  const { subject: subjectId, mode: modeSlug } = await params;
  const subject = subjects.find((candidate) => candidate.id === subjectId);
  const mode = modeFromSlug(modeSlug);
  return { title: subject && mode ? `${mode.label} · ${subject.name}` : 'Session' };
}

export default async function SessionPage({
  params,
}: {
  params: Promise<{ subject: string; mode: string }>;
}) {
  const { subject: subjectId, mode: modeSlug } = await params;
  const subject = subjects.find((candidate) => candidate.id === subjectId);
  const mode = modeFromSlug(modeSlug);
  if (!subject || !mode) notFound();

  return (
    <main id="content">
      <RevisionSession subjectId={subject.id} subjectName={subject.name} mode={mode.mode} />
    </main>
  );
}
