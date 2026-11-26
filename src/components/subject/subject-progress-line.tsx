'use client';

import { subjectProgress } from '@/core/progress-snapshot';
import { useProgress } from '@/features/progress-context';
import { ProgressBar } from '@/components/ui/progress-bar';

/**
 * Progression d'un sujet, sur sa carte.
 *
 * Îlot client dans une carte rendue côté serveur : la progression vit dans le
 * navigateur, le catalogue non. Tant que les données ne sont pas lues, le
 * composant ne rend rien plutôt qu'un squelette : trois lignes qui clignotent
 * sur un écran d'accueil font plus de bruit que de service.
 *
 * « Réussies » compte les questions distinctes réussies au moins une fois, pas
 * les bonnes réponses : revoir trois fois la même question ne fait pas
 * avancer la connaissance du sujet.
 */
export function SubjectProgressLine({ subjectId, total }: { subjectId: string; total: number }) {
  const { status, snapshot } = useProgress();

  if (status !== 'ready' || !snapshot) return null;

  const progress = subjectProgress(snapshot, subjectId, total);

  if (progress.answered === 0) {
    return <p className="eyebrow mt-4 text-muted">Jamais révisé</p>;
  }

  return (
    <div className="mt-4 max-w-sm">
      <ProgressBar
        value={progress.solved}
        max={progress.total}
        label={`${progress.solved} questions réussies sur ${progress.total} dans ce sujet`}
      />
      <p className="numeral mt-2 text-xs text-muted">
        {progress.solved} / {progress.total} réussies · {progress.accuracy} % de bonnes réponses
      </p>
    </div>
  );
}
