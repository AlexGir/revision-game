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
  name: 'JavaScript',
  description: 'Types, portée, égalité, asynchrone : le socle du langage et ses pièges.',
  category: 'development',
  monogram: 'JS',
  ink: 1,
  version: 1,
  chapters: [basics, promises],
};
