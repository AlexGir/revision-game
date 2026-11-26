import Link from 'next/link';
import type { RevisionMode } from '@/core/types';
import { Badge } from '@/components/ui/badge';
import { Container } from '@/components/ui/container';
import { ProgressBar } from '@/components/ui/progress-bar';

const MODE_LABELS: Record<RevisionMode, string> = {
  quiz: 'Quiz',
  'true-false': 'Vrai ou faux',
};

/**
 * Bandeau de session : où j'en suis, et comment sortir.
 *
 * Le chiffre et la barre disent la même chose de deux façons, parce qu'une
 * barre seule ne dit pas combien il reste de questions, et qu'un compteur
 * seul ne se lit pas d'un coup d'œil.
 */
export function SessionProgress({
  subjectId,
  subjectName,
  mode,
  index,
  total,
}: {
  subjectId: string;
  subjectName: string;
  mode: RevisionMode;
  /** Index de la question courante, à partir de 0. */
  index: number;
  total: number;
}) {
  const position = Math.min(index + 1, total);

  return (
    <div className="sticky top-0 z-30 border-b-2 border-rule bg-bg/90 backdrop-blur">
      <Container className="py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex items-center gap-3">
            <Link href={`/sujets/${subjectId}`} className="eyebrow text-muted hover:text-fg">
              ← {subjectName}
            </Link>
            <Badge tone="accent">{MODE_LABELS[mode]}</Badge>
          </div>

          <p className="numeral text-sm text-muted">
            {position} / {total}
          </p>
        </div>

        <ProgressBar
          value={position}
          max={total}
          label={`Question ${position} sur ${total}`}
          className="mt-3"
        />
      </Container>
    </div>
  );
}
