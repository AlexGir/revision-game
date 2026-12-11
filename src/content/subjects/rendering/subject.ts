import type { Subject } from '../../types';
import { delivery } from './delivery';
import { pipeline } from './pipeline';

/**
 * Métadonnées du sujet Rendu web.
 *
 * Deux chapitres seulement, et c'est volontaire : le sujet est une question de
 * compromis, pas de surface d'API. Mieux vaut dix notions tenues que vingt
 * survolées, et les questions liées au framework nomment leur version, parce
 * que c'est le domaine où les comportements par défaut changent le plus vite.
 */
export const rendering: Subject = {
  id: 'rendu-web',
  idPrefix: 'render',
  name: 'Rendu web',
  description: 'Client ou serveur, hydratation, streaming, et ce que le choix coûte à la page.',
  category: 'development',
  monogram: 'RW',
  ink: 4,
  version: 1,
  concepts: [
    { id: 'render.csr-ssr', name: 'Rendu client ou serveur' },
    { id: 'render.ssg-isr', name: 'Pré-génération et revalidation' },
    { id: 'render.hydration', name: 'Hydratation' },
    { id: 'render.streaming', name: 'Rendu en flux' },
    { id: 'render.server-components', name: 'Composants serveur' },
    { id: 'render.metrics', name: 'Métriques perçues' },
    { id: 'render.seo', name: 'Indexation et partage' },
    { id: 'render.bundle', name: 'Ce qui part dans le navigateur' },
    { id: 'render.caching', name: 'Caches' },
    { id: 'render.data-fetching', name: 'Chargement des données' },
  ],
  chapters: [pipeline, delivery],
};
