import type { Subject } from '../../types';
import { apiStyles } from './api-styles';
import { http } from './http';
import { realtime } from './realtime';

/**
 * Métadonnées du sujet Communication réseau.
 *
 * Trois chapitres : le protocole, le canal ouvert, le style d'API. Les
 * questions portent sur ce que le réseau garantit et ce qu'il ne garantit
 * pas, parce que c'est là que se cachent les pannes qu'on ne reproduit pas
 * en local.
 */
export const network: Subject = {
  id: 'reseau',
  idPrefix: 'net',
  name: 'Communication réseau',
  description:
    "HTTP, temps réel et styles d'API : ce que le réseau garantit, et ce qu'il ne garantit pas.",
  category: 'development',
  monogram: 'NET',
  ink: 2,
  version: 1,
  concepts: [
    { id: 'net.methods', name: 'Méthodes, sûreté, idempotence' },
    { id: 'net.status', name: 'Codes de statut' },
    { id: 'net.headers', name: 'En-têtes et cache' },
    { id: 'net.cors', name: 'CORS' },
    { id: 'net.cookies', name: 'Cookies' },
    { id: 'net.websocket', name: 'WebSocket' },
    { id: 'net.sse', name: "Flux d'événements serveur" },
    { id: 'net.polling', name: 'Interrogation du serveur' },
    { id: 'net.reconnection', name: 'Reconnexion' },
    { id: 'net.backpressure', name: 'Débit et pertes' },
    { id: 'net.rest', name: 'REST' },
    { id: 'net.graphql', name: 'GraphQL' },
    { id: 'net.grpc', name: 'gRPC et formats binaires' },
    { id: 'net.idempotency', name: "Clés d'idempotence" },
    { id: 'net.pagination', name: 'Pagination' },
  ],
  chapters: [http, realtime, apiStyles],
};
