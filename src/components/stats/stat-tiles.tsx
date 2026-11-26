import type { ProgressSnapshot } from '@/core/progress-snapshot';

/**
 * Les chiffres clés de la progression.
 *
 * Des tuiles et pas un graphique : six valeurs indépendantes, sans série ni
 * évolution à montrer, se lisent mieux en chiffres. Le nombre porte la
 * police display, le libellé reste en texte secondaire, et aucune valeur n'est
 * colorée pour elle-même : la couleur n'encode rien ici, donc elle n'a rien à
 * faire sur le chiffre.
 */
export function StatTiles({ snapshot }: { snapshot: ProgressSnapshot }) {
  const tiles = [
    { label: 'Niveau', value: String(snapshot.level.level) },
    { label: 'Expérience', value: `${snapshot.profile.xpTotal} XP` },
    { label: 'Questions traitées', value: String(snapshot.stats.answered) },
    { label: 'Taux de réussite', value: `${snapshot.stats.accuracy} %` },
    { label: 'Sessions', value: String(snapshot.stats.sessionCount) },
    {
      label: 'Série',
      value: `${snapshot.streak} j`,
      hint: `record ${snapshot.bestStreak} j`,
    },
  ];

  return (
    <dl className="grid grid-cols-2 border-t-2 border-rule sm:grid-cols-3">
      {tiles.map((tile) => (
        <div key={tile.label} className="border-r border-b border-border px-4 py-5 last:border-r-0">
          <dd className="numeral display-sm font-display">{tile.value}</dd>
          <dt className="eyebrow mt-2 text-muted">{tile.label}</dt>
          {tile.hint ? <p className="numeral mt-1 text-xs text-muted">{tile.hint}</p> : null}
        </div>
      ))}
    </dl>
  );
}
