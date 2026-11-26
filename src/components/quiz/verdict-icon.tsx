/**
 * Icônes de correction.
 *
 * La couleur ne porte jamais seule l'information juste/faux : une icône
 * l'accompagne toujours, et un libellé textuel l'accompagne à son tour. C'est
 * la règle posée dans le design system, et elle vaut pour les huit pour cent
 * d'hommes qui distinguent mal le rouge du vert comme pour une capture
 * d'écran en noir et blanc.
 */

export function CheckIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  );
}

export function CrossIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
