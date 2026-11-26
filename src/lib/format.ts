/**
 * Formatage des dates, côté client uniquement.
 *
 * `Intl` suit le fuseau du navigateur, qui n'est pas celui du serveur de
 * build : ces fonctions ne sont appelées que dans des composants clients,
 * après le montage, pour éviter une divergence d'hydratation.
 */

const dayFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDay(iso: string): string {
  return dayFormatter.format(new Date(iso));
}

export function formatDayTime(iso: string): string {
  const date = new Date(iso);
  return `${dayFormatter.format(date)} à ${timeFormatter.format(date)}`;
}
