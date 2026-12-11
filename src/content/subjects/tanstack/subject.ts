import type { Subject } from '../../types';
import { advanced } from './advanced';
import { basics } from './basics';

/**
 * Métadonnées du sujet TanStack Query.
 *
 * Deux chapitres, et la version est nommée dans les énoncés : la version 5 a
 * renommé `cacheTime` en `gcTime`, `isLoading` en `isPending`, `Hydrate` en
 * `HydrationBoundary`, et rendu `initialPageParam` obligatoire. Réviser sans
 * la version serait réviser une bibliothèque qui n'existe plus.
 */
export const tanstack: Subject = {
  id: 'tanstack-query',
  idPrefix: 'tanstack',
  name: 'TanStack Query',
  description: 'Le cache de requêtes : clés, fraîcheur, mutations, et quand il est de trop.',
  category: 'development',
  monogram: 'TQ',
  ink: 1,
  version: 1,
  concepts: [
    { id: 'tanstack.query-key', name: 'Clés de requête' },
    { id: 'tanstack.stale-gc', name: 'Fraîcheur et ramassage' },
    { id: 'tanstack.states', name: 'États de chargement' },
    { id: 'tanstack.refetch', name: 'Déclencheurs de rechargement' },
    { id: 'tanstack.initial-data', name: 'Données initiales et substituts' },
    { id: 'tanstack.mutations', name: 'Mutations et invalidation' },
    { id: 'tanstack.optimistic', name: 'Mise à jour optimiste' },
    { id: 'tanstack.enabled', name: 'Requêtes dépendantes' },
    { id: 'tanstack.pagination', name: 'Pagination et requêtes infinies' },
    { id: 'tanstack.ssr', name: 'Rendu serveur et hydratation' },
  ],
  chapters: [basics, advanced],
};
