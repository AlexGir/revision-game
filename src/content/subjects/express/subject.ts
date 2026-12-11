import type { Subject } from '../../types';
import { errors } from './errors';
import { middlewares } from './middlewares';
import { production } from './production';
import { routing } from './routing';

/**
 * Métadonnées du sujet Express.
 *
 * Plusieurs questions portent sur Express 4 ou sur Express 5 selon le cas :
 * le comportement des erreurs asynchrones, notamment, diffère d'une version à
 * l'autre pour un code identique. La version est toujours dite dans l'énoncé.
 */
export const express: Subject = {
  id: 'express',
  idPrefix: 'express',
  name: 'Express',
  description:
    'Routage, middlewares, erreurs, mise en production : le détail qui fait tomber une API.',
  category: 'development',
  monogram: 'EX',
  ink: 4,
  version: 1,
  concepts: [
    { id: 'express.route-order', name: 'Ordre des routes' },
    { id: 'express.params-query', name: 'Paramètres de route et de requête' },
    { id: 'express.mount-path', name: 'Préfixe de montage' },
    { id: 'express.not-found', name: 'Route de repli' },
    { id: 'express.next', name: 'Appel de next()' },
    { id: 'express.middleware-order', name: 'Ordre des middlewares' },
    { id: 'express.body-parsing', name: 'Analyse du corps' },
    { id: 'express.locals', name: 'Données attachées à la requête' },
    { id: 'express.error-middleware', name: "Gestionnaire d'erreurs" },
    { id: 'express.async-errors', name: 'Erreurs asynchrones' },
    { id: 'express.headers-sent', name: 'Réponse déjà envoyée' },
    { id: 'express.status', name: 'Codes de statut' },
    { id: 'express.trust-proxy', name: 'Derrière un reverse proxy' },
    { id: 'express.cors', name: 'CORS' },
    { id: 'express.shutdown', name: 'Arrêt du serveur' },
    { id: 'express.response-shapes', name: 'Forme des réponses' },
  ],
  chapters: [routing, middlewares, errors, production],
};
