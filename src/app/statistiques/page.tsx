import type { Metadata } from 'next';
import { ProgressProvider } from '@/features/progress-context';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { StatsContent } from '@/components/stats/stats-content';

export const metadata: Metadata = {
  title: 'Statistiques',
};

/**
 * Page de statistiques. Le contenu est entièrement client : il n'existe que
 * dans le navigateur de l'utilisateur, et aucun rendu serveur ne peut le
 * connaître.
 */
export default function StatsPage() {
  return (
    <>
      <SiteHeader />
      <main id="content">
        <ProgressProvider>
          <StatsContent />
        </ProgressProvider>
      </main>
      <SiteFooter />
    </>
  );
}
