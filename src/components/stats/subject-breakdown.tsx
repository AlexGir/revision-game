import Link from 'next/link';
import { questionCount } from '@/content/catalog';
import type { Subject } from '@/content/types';
import { subjectProgress, type ProgressSnapshot } from '@/core/progress-snapshot';
import { ProgressBar } from '@/components/ui/progress-bar';

/**
 * Progression sujet par sujet.
 *
 * Les barres sont toutes de la même couleur, volontairement : leur longueur
 * encode une quantité, pas une identité. Le sujet est déjà nommé par son
 * monogramme et par son titre, et repeindre chaque barre de l'encre de son
 * sujet ferait croire que la couleur veut dire quelque chose de plus.
 *
 * Les sujets jamais ouverts restent dans la liste, à zéro : savoir ce qu'on
 * n'a pas encore révisé fait partie de la progression.
 */
export function SubjectBreakdown({
  snapshot,
  subjects,
}: {
  snapshot: ProgressSnapshot;
  subjects: Subject[];
}) {
  const rows = subjects
    .map((subject) => ({
      subject,
      progress: subjectProgress(snapshot, subject.id, questionCount(subject)),
    }))
    .sort((a, b) => b.progress.solved - a.progress.solved);

  return (
    <ul>
      {rows.map(({ subject, progress }) => (
        <li key={subject.id} className="border-t border-border py-5 first:border-t-0">
          <Link href={`/sujets/${subject.id}`} className="group block">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-display text-lg group-hover:text-accent-text dark:group-hover:text-accent">
                <span
                  aria-hidden="true"
                  className="numeral mr-3 inline-flex h-6 w-6 items-center justify-center align-middle text-[0.6875rem] font-bold text-ink-fg"
                  style={{ backgroundColor: `var(--color-ink-${subject.ink})` }}
                >
                  {subject.monogram}
                </span>
                {subject.name}
              </h3>
              <p className="numeral text-sm text-muted">
                {progress.solved} / {progress.total} réussies
                {progress.accuracy !== null ? ` · ${progress.accuracy} % de bonnes réponses` : ''}
              </p>
            </div>

            <ProgressBar
              value={progress.solved}
              max={progress.total}
              label={`${subject.name} : ${progress.solved} questions réussies sur ${progress.total}`}
              className="mt-3"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
