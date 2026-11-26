import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { SiteHeader } from '@/components/site-header';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="content" className="py-20">
        <Container>
          <p className="eyebrow text-accent-text dark:text-accent">404</p>
          <h1 className="display-md mt-4 font-display">Cette page n&apos;existe pas.</h1>
          <p className="mt-4 text-muted">
            Le sujet a peut-être été renommé, ou le lien est incomplet.
          </p>
          <Link
            href="/"
            className="eyebrow mt-8 inline-flex bg-accent-strong px-4 py-2.5 text-accent-fg"
          >
            Revenir aux sujets
          </Link>
        </Container>
      </main>
    </>
  );
}
