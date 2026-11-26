/**
 * Barre de progression.
 *
 * Expose un vrai `role="progressbar"` avec ses valeurs : la progression dans
 * une session est une information, pas une décoration, et un lecteur d'écran
 * doit pouvoir l'annoncer. Le libellé est obligatoire pour cette raison.
 */
export function ProgressBar({
  value,
  max,
  label,
  className = '',
}: {
  value: number;
  max: number;
  /** Libellé accessible, par exemple « Question 3 sur 10 ». */
  label: string;
  className?: string;
}) {
  const safeMax = Math.max(1, max);
  const clamped = Math.min(Math.max(0, value), safeMax);
  const percent = Math.round((clamped / safeMax) * 100);

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-label={label}
      className={`h-1.5 w-full overflow-hidden bg-surface ${className}`}
    >
      <div
        className="h-full bg-accent transition-[width] duration-300 ease-out"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
