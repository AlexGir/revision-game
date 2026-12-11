import type { Subject } from '../../types';
import { concurrency } from './concurrency';
import { crypto } from './crypto';
import { errors } from './errors';
import { eventLoop } from './event-loop';
import { files } from './files';
import { http } from './http';
import { modules } from './modules';
import { npm } from './npm';
import { observability } from './observability';
import { performance } from './performance';
import { processChapter } from './process';
import { streams } from './streams';

/**
 * Métadonnées du sujet Node.js.
 *
 * Quarante-huit notions, deux questions chacune : le même piège revient dans
 * un autre habillage, sur un autre code, pour que la deuxième rencontre teste
 * la compréhension plutôt que la mémoire de l'énoncé.
 *
 * L'ordre des chapitres va du moteur (modules, boucle, flux) à ce qui entoure
 * un service en production (processus, secrets, dépendances, observabilité).
 */
export const nodejs: Subject = {
  id: 'nodejs',
  idPrefix: 'node',
  name: 'Node.js',
  description: "Modules, boucle d'événements, flux, erreurs : ce qui fait tomber un service.",
  category: 'development',
  monogram: 'N',
  ink: 3,
  version: 2,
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
    { id: 'node.fs-promises', name: 'Lecture et écriture de fichiers' },
    { id: 'node.path-join', name: 'join, resolve et normalisation' },
    { id: 'node.path-traversal', name: 'Chemins venus du client' },
    { id: 'node.fs-races', name: 'Tester puis agir sur un fichier' },
    { id: 'node.http-server', name: 'Serveur HTTP natif' },
    { id: 'node.fetch-timeouts', name: 'fetch, délais et erreurs' },
    { id: 'node.http-headers', name: 'En-têtes HTTP' },
    { id: 'node.http-streaming', name: 'Réponses en flux' },
    { id: 'node.env-config', name: "Variables d'environnement" },
    { id: 'node.argv', name: 'Arguments de ligne de commande' },
    { id: 'node.child-process', name: 'Sous-processus et injection' },
    { id: 'node.signals', name: 'Signaux' },
    { id: 'node.randomness', name: 'Aléa sûr ou non' },
    { id: 'node.hashing', name: 'Hachage des mots de passe' },
    { id: 'node.hmac-signatures', name: 'Signatures HMAC' },
    { id: 'node.secrets-handling', name: 'Manipulation des secrets' },
    { id: 'node.semver', name: 'Versionnage sémantique' },
    { id: 'node.lockfile', name: 'Fichier de verrouillage' },
    { id: 'node.dependency-types', name: 'Types de dépendances' },
    { id: 'node.package-exports', name: 'Champ exports' },
    { id: 'node.worker-threads', name: 'Fils de travail' },
    { id: 'node.cluster', name: 'Processus en grappe' },
    { id: 'node.concurrency-limit', name: 'Parallélisme borné' },
    { id: 'node.race-conditions', name: 'Accès concurrents' },
    { id: 'node.leaks-listeners', name: 'Fuites par écouteurs' },
    { id: 'node.buffer-allocation', name: 'Allocation des buffers' },
    { id: 'node.memory-growth', name: 'Croissance de la mémoire' },
    { id: 'node.measuring', name: 'Mesurer durée et mémoire' },
    { id: 'node.async-local-storage', name: 'Contexte asynchrone' },
    { id: 'node.error-stacks', name: "Piles et causes d'erreur" },
    { id: 'node.structured-logs', name: 'Journaux structurés' },
    { id: 'node.health-checks', name: 'Sondes de santé' },
  ],
  chapters: [
    modules,
    eventLoop,
    streams,
    errors,
    files,
    http,
    processChapter,
    crypto,
    npm,
    concurrency,
    performance,
    observability,
  ],
};
