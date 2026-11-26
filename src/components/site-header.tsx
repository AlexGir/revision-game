import Link from 'next/link';
import { Container } from './ui/container';
import { ThemeToggle } from './theme-toggle';

/**
 * En-tête de l'application.
 *
 * Deux destinations seulement : les sujets et les statistiques. Il n'apparaît
 * pas pendant une session, où la seule navigation utile est le retour au
 * sujet, dans le bandeau de progression.
 */
const NAV = [
  { href: '/', label: 'Sujets' },
  { href: '/statistiques', label: 'Statistiques' },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-rule bg-bg/85 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" className="font-display text-lg tracking-tight whitespace-nowrap">
          révisions<span className="text-accent-text italic dark:text-accent">.quotidiennes</span>
        </Link>

        <div className="flex items-center gap-5">
          <nav aria-label="Navigation principale" className="flex items-center gap-5">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="eyebrow text-muted transition-colors hover:text-fg"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </Container>
    </header>
  );
}
