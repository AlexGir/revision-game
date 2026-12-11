import type { Subject } from '../../types';
import { compose } from './compose';
import { images } from './images';
import { runtime } from './runtime';

/**
 * Métadonnées du sujet Docker.
 *
 * Trois chapitres : construire, exécuter, assembler. Beaucoup de questions
 * reprennent des situations de l'infrastructure de ce projet (image Next en
 * sortie standalone, proxy partagé, déploiement par la CI), parce qu'une
 * notion révisée sur son propre terrain se retient mieux.
 */
export const docker: Subject = {
  id: 'docker',
  idPrefix: 'docker',
  name: 'Docker',
  description: 'Images et couches, cycle de vie des conteneurs, Compose et mise en production.',
  category: 'development',
  monogram: 'DK',
  ink: 3,
  version: 1,
  concepts: [
    { id: 'docker.layers', name: 'Couches et cache de build' },
    { id: 'docker.dockerfile', name: 'Instructions du Dockerfile' },
    { id: 'docker.multi-stage', name: 'Étapes multiples' },
    { id: 'docker.context', name: 'Contexte de build' },
    { id: 'docker.base-images', name: 'Images de base et étiquettes' },
    { id: 'docker.containers', name: 'Cycle de vie du conteneur' },
    { id: 'docker.volumes', name: 'Volumes et montages' },
    { id: 'docker.network', name: 'Réseau et publication de ports' },
    { id: 'docker.env-secrets', name: 'Variables et secrets' },
    { id: 'docker.signals', name: 'Signaux et arrêt propre' },
    { id: 'docker.compose', name: 'Compose' },
    { id: 'docker.healthcheck', name: 'Sondes de santé' },
    { id: 'docker.logs', name: 'Journaux' },
    { id: 'docker.build-vs-image', name: 'Construire ou récupérer' },
    { id: 'docker.proxy', name: 'Proxy et routage' },
  ],
  chapters: [images, runtime, compose],
};
