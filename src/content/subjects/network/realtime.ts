import type { Chapter } from '../../types';

/** Communication réseau : garder un canal ouvert. */
export const realtime: Chapter = {
  id: 'realtime',
  name: 'Temps réel',
  description: "WebSocket, flux d'événements, interrogation répétée, reconnexion, débit.",
  questions: [
    {
      id: 'net.realtime.001',
      concept: 'net.websocket',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Comment une connexion WebSocket commence-t-elle ?',
      choices: [
        {
          id: 'a',
          text: 'Par une requête HTTP `GET` portant `Upgrade: websocket`, à laquelle le serveur répond 101',
        },
        { id: 'b', text: 'Par une connexion TCP directe, sans passer par HTTP' },
        { id: 'c', text: 'Par un `POST` sur une adresse dédiée' },
        { id: 'd', text: 'Par une négociation UDP, pour la latence' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'La poignée de main est du HTTP : le client demande un changement de protocole, le serveur répond 101 Switching Protocols, puis la même connexion TCP sert à échanger des trames dans les deux sens.',
        },
        {
          type: 'paragraph',
          text: "C'est ce qui rend WebSocket déployable : il passe par le port 443 et traverse les infrastructures existantes, à condition que le proxy en place sache relayer la montée en version.",
        },
        {
          type: 'code',
          language: 'http',
          code: 'GET /flux HTTP/1.1\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\n\nHTTP/1.1 101 Switching Protocols',
        },
      ],
      tags: ['temps-réel'],
    },
    {
      id: 'net.realtime.002',
      concept: 'net.websocket',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "Les cookies et l'origine protègent une connexion WebSocket comme ils protègent une requête HTTP.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "La poignée de main envoie bien les cookies du domaine, mais la politique de même origine ne s'applique pas : n'importe quelle page peut ouvrir une connexion vers n'importe quel serveur, et le serveur reçoit les cookies de l'utilisateur.",
        },
        {
          type: 'paragraph',
          text: "Il faut donc vérifier l'en-tête `Origin` soi-même au moment de la poignée de main, et préférer un jeton explicite à l'authentification par cookie seul. Un serveur qui fait confiance au cookie accepte une connexion ouverte depuis un site hostile.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "L'attaque porte un nom, « cross-site WebSocket hijacking », et elle est facile à manquer parce que tout fonctionne parfaitement pendant le développement.",
        },
      ],
      tags: ['temps-réel', 'sécurité'],
    },
    {
      id: 'net.realtime.003',
      concept: 'net.sse',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Quand un flux d'événements serveur est-il préférable à un WebSocket ?",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const flux = new EventSource('/api/notifications');\nflux.onmessage = (evenement) => afficher(JSON.parse(evenement.data));",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Quand les données ne vont que du serveur vers le client : c'est du HTTP ordinaire, et la reconnexion est automatique",
        },
        { id: 'b', text: 'Quand il faut échanger dans les deux sens avec une latence minimale' },
        { id: 'c', text: 'Quand les messages sont binaires' },
        { id: 'd', text: 'Jamais : le format est obsolète' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un flux d'événements est une réponse HTTP qui ne se termine pas, de type `text/event-stream`. Le navigateur gère la reconnexion et renvoie `Last-Event-ID` pour reprendre où il s'était arrêté : du code qu'on n'écrit pas.",
        },
        {
          type: 'paragraph',
          text: 'Les limites sont nettes : un seul sens, du texte uniquement, et en HTTP/1.1 la limite de six connexions par origine est vite atteinte si plusieurs onglets ouvrent un flux. En HTTP/2, le multiplexage lève cette contrainte.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Pour des notifications, une barre de progression ou un tableau de bord qui se met à jour, c'est souvent le bon choix : un WebSocket apporte un canal retour dont on ne se sert pas, et tout le code de reconnexion à écrire.",
        },
      ],
      tags: ['temps-réel'],
    },
    {
      id: 'net.realtime.004',
      concept: 'net.sse',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "Un intermédiaire qui met la réponse en mémoire tampon peut empêcher un flux d'événements de fonctionner.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Un proxy qui attend d'avoir une réponse complète avant de la transmettre retient les événements : le client ne reçoit rien, jusqu'à ce que tout arrive d'un coup ou que la connexion expire. Le flux fonctionne en local et échoue en production.",
        },
        {
          type: 'paragraph',
          text: 'Les correctifs sont connus : désactiver la mise en tampon sur le proxy, envoyer un commentaire périodique pour garder la connexion vivante, et ne pas compresser le flux.',
        },
        {
          type: 'code',
          language: 'http',
          code: 'Content-Type: text/event-stream\nCache-Control: no-cache\nX-Accel-Buffering: no   → demande à nginx de ne pas mettre en tampon',
        },
      ],
      tags: ['temps-réel'],
    },
    {
      id: 'net.realtime.005',
      concept: 'net.polling',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Qu'est-ce qui distingue l'interrogation longue de l'interrogation répétée ?",
      choices: [
        {
          id: 'a',
          text: "Le serveur garde la requête ouverte jusqu'à ce qu'il ait quelque chose à dire, au lieu de répondre vide immédiatement",
        },
        { id: 'b', text: 'Elle utilise un autre protocole que HTTP' },
        { id: 'c', text: 'Le client envoie plusieurs requêtes en parallèle' },
        { id: 'd', text: 'Elle interroge moins souvent, avec un intervalle plus long' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "En interrogation répétée, le client redemande toutes les n secondes et reçoit le plus souvent « rien de neuf » : du trafic pour rien, et une latence égale à l'intervalle. En interrogation longue, le serveur ne répond qu'à l'événement, et le client relance aussitôt.",
        },
        {
          type: 'paragraph',
          text: "C'est la solution de repli historique, et elle reste utile : elle ne demande rien de particulier à l'infrastructure, puisque chaque échange est une requête HTTP ordinaire.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Son coût est caché côté serveur : chaque client en attente occupe une connexion. Sur un serveur à fils d'exécution bloquants, c'est rédhibitoire ; sur une boucle d'événements comme Node, c'est tenable.",
        },
      ],
      tags: ['temps-réel'],
    },
    {
      id: 'net.realtime.006',
      concept: 'net.polling',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Interroger le serveur toutes les cinq secondes est toujours un mauvais choix.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "C'est souvent le bon choix. Une interrogation périodique est triviale à écrire, se met en cache, survit à une coupure réseau sans code particulier, et tolère n'importe quel intermédiaire. Pour une donnée qui change rarement, elle suffit.",
        },
        {
          type: 'paragraph',
          text: 'Le temps réel se paie en complexité : état de connexion à afficher, reconnexion, reprise du fil manqué, tests plus difficiles. Il faut que le besoin le justifie, comme une collaboration simultanée ou un prix qui bouge en continu.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Un bon intermédiaire existe : interroger seulement quand l'onglet est visible. La page masquée ne demande rien, et se remet à jour au retour de l'utilisateur.",
        },
      ],
      tags: ['temps-réel'],
    },
    {
      id: 'net.realtime.007',
      concept: 'net.reconnection',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que manque-t-il à cette stratégie de reconnexion ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'socket.onclose = () => {\n  setTimeout(connecter, 1000);\n};',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Un délai croissant et une part d'aléatoire : sinon tous les clients reviennent ensemble, chaque seconde, sur un serveur déjà en difficulté",
        },
        { id: 'b', text: 'Un appel à `socket.close()` avant de reconnecter' },
        { id: 'c', text: 'Rien : une seconde est un bon compromis' },
        { id: 'd', text: 'Un passage en interrogation répétée' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Si le serveur redémarre, tous ses clients se sont déconnectés au même instant et reviennent au même instant, indéfiniment. Le délai doit croître à chaque échec, et porter une part d'aléatoire pour disperser les retours.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'const delai = Math.min(30_000, 500 * 2 ** essais) * (0.5 + Math.random() / 2);',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Deux détails qui changent l'expérience : remettre le compteur à zéro après une connexion stable, et ne pas tenter de reconnexion quand le navigateur se déclare hors ligne.",
        },
      ],
      tags: ['temps-réel'],
    },
    {
      id: 'net.realtime.008',
      concept: 'net.reconnection',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Un WebSocket inactif peut être fermé par un intermédiaire sans que le client en soit averti tout de suite.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Proxys, équilibreurs de charge et passerelles mobiles coupent les connexions oisives, souvent après une minute. La socket peut rester « ouverte » du point de vue de l'application alors que rien ne passe plus, jusqu'au prochain envoi.",
        },
        {
          type: 'paragraph',
          text: "D'où le battement de cœur applicatif : un petit message périodique dans les deux sens, et une fermeture décidée par le client s'il n'a rien reçu dans le délai imparti. L'API du navigateur n'expose pas les trames `ping` du protocole, il faut donc le faire au niveau des messages.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Sans cela, le symptôme est une application qui « marche mais ne reçoit plus rien », sans erreur, et qui se répare quand l'utilisateur recharge la page.",
        },
      ],
      tags: ['temps-réel'],
    },
    {
      id: 'net.realtime.009',
      concept: 'net.backpressure',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que se passe-t-il si on envoie plus vite que le réseau ne transmet ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'for (const position of positions) {\n  socket.send(JSON.stringify(position));\n}',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Les messages s'accumulent dans un tampon en mémoire, dont `bufferedAmount` donne la taille : la mémoire grimpe et le retard augmente",
        },
        { id: 'b', text: "`send` bloque jusqu'à ce que le message soit parti" },
        { id: 'c', text: 'Les messages en trop sont supprimés silencieusement' },
        { id: 'd', text: '`send` lève une exception quand le tampon est plein' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`send` ne bloque jamais et ne signale rien : il met en file. Sur un réseau lent, le tampon grossit, la mémoire de l'onglet avec, et le destinataire reçoit des données de plus en plus anciennes.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'if (socket.bufferedAmount < 64 * 1024) {\n  socket.send(charge);\n} // sinon : ignorer, agréger, ou ne garder que la dernière valeur',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Pour une position de curseur ou un cours de bourse, la bonne réponse est de jeter : seule la dernière valeur compte. Pour des messages de discussion, il faut au contraire les conserver, donc ralentir la production.',
        },
      ],
      tags: ['temps-réel', 'performance'],
    },
    {
      id: 'net.realtime.010',
      concept: 'net.backpressure',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Un message perdu pendant une coupure est renvoyé automatiquement à la reconnexion.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Rien ne le renvoie. Une nouvelle connexion est une nouvelle connexion : ce qui a été émis pendant la coupure est perdu, et le client ne sait même pas ce qu'il a manqué.",
        },
        {
          type: 'paragraph',
          text: "La reprise se construit : numéroter les messages, garder le dernier identifiant reçu, et le renvoyer à la reconnexion pour que le serveur rejoue la suite. C'est exactement ce que le flux d'événements serveur offre gratuitement avec `Last-Event-ID`.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La solution la plus simple reste souvent la meilleure : à la reconnexion, recharger l'état complet depuis l'API plutôt que tenter de rejouer un historique.",
        },
      ],
      tags: ['temps-réel'],
    },
  ],
};
