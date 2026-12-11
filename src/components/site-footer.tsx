import Link from 'next/link';
import { Container } from './ui/container';

export function SiteFooter() {
  return (
    <footer className="rule-strong mt-16 py-8">
      <Container className="flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow text-muted">Application personnelle de révision</p>
        {/*
          Seule porte d'entrée vers la relecture : la page sert à vérifier les
          contenus, pas à réviser, et elle n'a donc rien à faire dans la
          navigation principale.
        */}
        <Link href="/relecture" className="eyebrow text-muted hover:text-fg">
          Relire les contenus
        </Link>
        <p className="eyebrow text-muted">Données stockées sur cet appareil</p>
      </Container>
    </footer>
  );
}
