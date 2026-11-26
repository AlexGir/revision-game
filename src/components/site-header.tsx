import Link from 'next/link';
import { Container } from './ui/container';
import { ThemeToggle } from './theme-toggle';

/**
 * En-tête de l'application.
 *
 * La navigation reste vide tant que les écrans n'existent pas : un lien mort
 * coûte plus cher qu'un menu absent, et `typedRoutes` refuserait de compiler
 * une route inexistante, ce qui est exactement la bonne contrainte.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-rule bg-bg/85 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" className="font-display text-lg tracking-tight whitespace-nowrap">
          révisions<span className="text-accent-text italic dark:text-accent">.quotidiennes</span>
        </Link>
        <ThemeToggle />
      </Container>
    </header>
  );
}
