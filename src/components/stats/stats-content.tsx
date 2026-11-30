'use client';

import Link from 'next/link';
import { subjects } from '@/content/catalog';
import { useProgress } from '@/features/progress-context';
import { buttonStyles } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { AchievementGrid } from './achievement-grid';
import { DataBackup } from './data-backup';
import { SessionHistory } from './session-history';
import { StatTiles } from './stat-tiles';
import { SubjectBreakdown } from './subject-breakdown';
import { WeakConcepts } from './weak-concepts';

/**
 * La page de statistiques.
 *
 * Trois états explicites plutôt qu'un seul rendu optimiste : chargement,
 * stockage indisponible, et aucune session jouée. Le dernier est le plus
 * important : un écran rempli de zéros donne l'impression d'un bug, alors
 * qu'il ne manque qu'une première session.
 *
 * Le bloc de sauvegarde est rendu au même endroit de l'arbre dans tous les
 * cas, et pas dupliqué dans chaque branche. Sans cela, un import réussi
 * depuis l'écran vide démonterait le composant au moment où la page se
 * remplit, et son message de confirmation disparaîtrait aussitôt affiché.
 */
export function StatsContent() {
  const { status, snapshot } = useProgress();

  if (status === 'loading') {
    return (
      <Container className="py-16">
        <p className="eyebrow text-muted">Lecture de la progression…</p>
      </Container>
    );
  }

  if (status === 'unavailable' || !snapshot) {
    return (
      <Container className="py-16">
        <h1 className="display-md font-display">Progression indisponible</h1>
        <p className="mt-4 max-w-xl text-muted">
          Ce navigateur bloque le stockage local, en navigation privée stricte par exemple. Les
          sessions restent jouables, mais rien ne peut être conservé entre deux visites.
        </p>
      </Container>
    );
  }

  const empty = snapshot.stats.answered === 0;

  return (
    <>
      {empty ? (
        <section className="py-12 sm:py-16">
          <Container>
            <h1 className="display-lg font-display">Statistiques</h1>
            <p className="mt-4 max-w-xl text-muted sm:text-lg">
              Rien à montrer tant qu&apos;aucune question n&apos;a été traitée. Une session de dix
              questions suffit à remplir cette page.
            </p>
            <Link href="/" className={`${buttonStyles('primary', 'lg')} mt-8`}>
              Choisir un sujet
            </Link>
          </Container>
        </section>
      ) : (
        <>
          <section className="py-12 sm:py-16">
            <Container>
              <h1 className="display-lg font-display">Statistiques</h1>
              <p className="mt-4 max-w-2xl text-muted sm:text-lg">
                Tout est recalculé depuis les réponses enregistrées sur cet appareil.
              </p>

              <div className="mt-10">
                <StatTiles snapshot={snapshot} />
              </div>
            </Container>
          </section>

          <section aria-labelledby="subjects-title" className="rule-strong py-10 sm:py-14">
            <Container>
              <h2 id="subjects-title" className="eyebrow text-muted">
                Par sujet
              </h2>
              <div className="mt-6">
                <SubjectBreakdown snapshot={snapshot} subjects={subjects} />
              </div>
            </Container>
          </section>

          <section aria-labelledby="weak-title" className="rule-strong py-10 sm:py-14">
            <Container>
              <h2 id="weak-title" className="eyebrow text-muted">
                À revoir
              </h2>
              <div className="mt-6">
                <WeakConcepts />
              </div>
            </Container>
          </section>

          <section aria-labelledby="achievements-title" className="rule-strong py-10 sm:py-14">
            <Container>
              <h2 id="achievements-title" className="eyebrow text-muted">
                Succès
              </h2>
              <div className="mt-6">
                <AchievementGrid snapshot={snapshot} />
              </div>
            </Container>
          </section>

          <section aria-labelledby="history-title" className="rule-strong py-10 sm:py-14">
            <Container>
              <h2 id="history-title" className="eyebrow text-muted">
                Dernières sessions
              </h2>
              <div className="mt-6">
                <SessionHistory sessions={snapshot.recentSessions} />
              </div>
            </Container>
          </section>
        </>
      )}

      <section aria-labelledby="backup-title" className="rule-strong py-10 sm:py-14">
        <Container>
          <h2 id="backup-title" className="eyebrow text-muted">
            Sauvegarde
          </h2>
          <div className="mt-6">
            <DataBackup />
          </div>
        </Container>
      </section>
    </>
  );
}
