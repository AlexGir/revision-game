import type { Subject } from '../../types';
import { basics } from './basics';
import { promises } from './promises';

/**
 * Métadonnées du sujet JavaScript.
 *
 * Ajouter un chapitre : créer son fichier, l'importer, l'ajouter à `chapters`
 * et incrémenter `version`. Rien d'autre à toucher dans l'application.
 */
export const javascript: Subject = {
  id: 'javascript',
  idPrefix: 'js',
  name: 'JavaScript',
  description: 'Types, portée, égalité, asynchrone : le socle du langage et ses pièges.',
  category: 'development',
  monogram: 'JS',
  ink: 1,
  version: 2,
  concepts: [
    { id: 'js.types', name: 'Types primitifs' },
    { id: 'js.equality', name: 'Égalité et coercition' },
    { id: 'js.scope', name: 'Portée et liaisons' },
    { id: 'js.arrays', name: 'Méthodes de tableau' },
    { id: 'js.this', name: 'Valeur de this' },
    { id: 'js.numbers', name: 'Nombres flottants' },
    { id: 'js.promise-combinators', name: 'Combinateurs de promesses' },
    { id: 'js.async-sequencing', name: 'Séquentiel ou parallèle' },
    { id: 'js.microtasks', name: "Ordre d'exécution et microtâches" },
    { id: 'js.promise-errors', name: 'Erreurs dans une chaîne de promesses' },
    { id: 'js.async-return', name: "Valeur de retour d'une fonction async" },
    { id: 'js.cancellation', name: 'Délais et interruption' },
  ],
  chapters: [basics, promises],
};
