import type { Subject } from '../../types';
import { errors } from './errors';
import { eventLoop } from './event-loop';
import { modules } from './modules';
import { streams } from './streams';

/**
 * Métadonnées du sujet Node.js.
 *
 * Seize notions, deux questions chacune : le même piège revient dans un autre
 * habillage, sur un autre code, pour que la deuxième rencontre teste la
 * compréhension plutôt que la mémoire de l'énoncé.
 */
export const nodejs: Subject = {
  id: 'nodejs',
  name: 'Node.js',
  description: "Modules, boucle d'événements, flux, erreurs : ce qui fait tomber un service.",
  category: 'development',
  monogram: 'N',
  ink: 3,
  version: 1,
  concepts: [
    { id: 'node.modules-systems', name: 'CommonJS ou ESM' },
    { id: 'node.module-paths', name: 'Résolution des chemins' },
    { id: 'node.module-cache', name: 'Cache et exports des modules' },
    { id: 'node.esm-features', name: 'Spécificités des modules ES' },
    { id: 'node.phases', name: 'Phases de la boucle' },
    { id: 'node.next-tick', name: 'nextTick et microtâches' },
    { id: 'node.blocking', name: 'Blocage de la boucle' },
    { id: 'node.timers', name: 'Minuteurs et vie du processus' },
    { id: 'node.backpressure', name: 'Contre-pression' },
    { id: 'node.pipeline-errors', name: 'Erreurs dans une chaîne de flux' },
    { id: 'node.buffers', name: 'Buffers et encodages' },
    { id: 'node.stream-modes', name: 'Modes de lecture' },
    { id: 'node.unhandled-rejection', name: 'Rejets non gérés' },
    { id: 'node.emitter-errors', name: "Événement error d'un émetteur" },
    { id: 'node.error-first', name: 'Callbacks à erreur première' },
    { id: 'node.process-exit', name: 'Arrêt du processus' },
  ],
  chapters: [modules, eventLoop, streams, errors],
};
