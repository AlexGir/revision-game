import Link from 'next/link';
import { questionCount } from '@/content/catalog';
import type { Subject } from '@/content/types';
import { Badge } from '@/components/ui/badge';
import { SubjectProgressLine } from './subject-progress-line';

/**
 * Carte d'un sujet sur l'écran de sélection.
 *
 * La vignette est un monogramme typographique rempli de l'encre du sujet :
 * pas d'emoji ni de pack d'icônes à installer, et le résultat reste dans le
 * système visuel du portfolio. Les quatre encres sont déjà lisibles sous du
 * texte near-black, ce qui a été mesuré là-bas.
 *
 * Le nombre de questions est dérivé du contenu, jamais saisi à la main.
 */
export function SubjectCard({ subject }: { subject: Subject }) {
  const count = questionCount(subject);

  return (
    <li className="group border-t border-border">
      <Link
        href={`/sujets/${subject.id}`}
        className="grid gap-5 py-6 sm:grid-cols-[5rem_minmax(0,1fr)] sm:items-start sm:gap-8"
      >
        <span
          aria-hidden="true"
          className="numeral grain flex h-20 w-20 items-center justify-center text-2xl font-bold text-ink-fg transition-transform duration-500 ease-out group-hover:-translate-y-1"
          style={{ backgroundColor: `var(--color-ink-${subject.ink})` }}
        >
          {subject.monogram}
        </span>

        <div className="min-w-0">
          <h3 className="display-sm font-display">
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_1px]">
              {subject.name}
            </span>
          </h3>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            {subject.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge>{`${count} question${count > 1 ? 's' : ''}`}</Badge>
            <Badge>{`${subject.chapters.length} chapitre${subject.chapters.length > 1 ? 's' : ''}`}</Badge>
          </div>

          <SubjectProgressLine subjectId={subject.id} total={count} />
        </div>
      </Link>
    </li>
  );
}
