import type { Chapter } from '../../types';

/** Communication réseau : les styles d_API, et ce qu_ils déplacent. */
export const apiStyles: Chapter = {
  id: 'api-styles',
  name: "Styles d'API",
  description: "REST, GraphQL, gRPC, clés d'idempotence, pagination.",
  questions: [
    {
      id: 'net.api-styles.001',
      concept: 'net.rest',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Laquelle de ces routes suit le mieux les conventions REST ?',
      choices: [
        { id: 'a', text: '`DELETE /sessions/42`' },
        { id: 'b', text: '`POST /supprimerSession?id=42`' },
        { id: 'c', text: '`GET /sessions/42/delete`' },
        { id: 'd', text: '`POST /sessions/delete` avec `{ id: 42 }`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "REST nomme des ressources et laisse la méthode HTTP porter l'action. Le verbe n'a donc rien à faire dans le chemin : `DELETE /sessions/42` dit tout, et hérite au passage de la sémantique du protocole.",
        },
        {
          type: 'paragraph',
          text: "La proposition en `GET` est la pire : un `GET` doit être sûr. Un lien, un préchargement de navigateur ou un robot d'indexation suffirait à supprimer la ressource.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Toutes les opérations ne se plient pas à ce moule, et c'est admis : une action comme « relancer la session » devient alors une ressource à part, par exemple `POST /sessions/42/relances`.",
        },
      ],
      tags: ['api'],
    },
    {
      id: 'net.api-styles.002',
      concept: 'net.rest',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Une API REST sans état interdit de garder une session utilisateur.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "L'absence d'état porte sur le serveur, pas sur l'utilisateur : chaque requête doit contenir de quoi être traitée seule, sans dépendre de ce que le serveur se rappellerait de la requête précédente. Un jeton ou un cookie envoyé à chaque fois remplit ce contrat.",
        },
        {
          type: 'paragraph',
          text: "Ce que cela interdit, c'est l'état conversationnel en mémoire du processus : un panier stocké dans une variable, ou une étape d'assistant retenue côté serveur. Cela empêcherait de répartir les requêtes sur plusieurs instances.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est la propriété qui rend la montée en charge horizontale possible : n'importe quelle instance peut répondre à n'importe quelle requête, et en perdre une ne perd rien.",
        },
      ],
      tags: ['api'],
    },
    {
      id: 'net.api-styles.003',
      concept: 'net.graphql',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quel problème GraphQL résout-il par rapport à une API REST ?',
      choices: [
        {
          id: 'a',
          text: 'Le client décrit les champs dont il a besoin, ce qui évite les allers-retours multiples et les réponses trop larges',
        },
        { id: 'b', text: 'Il supprime le besoin de valider les entrées côté serveur' },
        { id: 'c', text: 'Il est plus rapide, car binaire' },
        { id: 'd', text: 'Il met les réponses en cache automatiquement' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le gain est pour le client : une seule requête ramène exactement l'arbre de données voulu, au lieu d'enchaîner trois appels REST et de jeter la moitié de chaque réponse. C'est précieux quand plusieurs clients ont des besoins différents.",
        },
        {
          type: 'paragraph',
          text: 'Ce qui est déplacé, pas supprimé : la complexité passe côté serveur, dans les résolveurs, et le cache HTTP ne fonctionne plus comme avant puisque tout passe par une adresse unique, souvent en `POST`.',
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Une requête profonde peut aussi coûter très cher à exécuter. Une API publique en GraphQL a besoin d'une limite de profondeur ou d'un budget de complexité, ce qu'une API REST obtient par la forme de ses routes.",
        },
      ],
      tags: ['api'],
    },
    {
      id: 'net.api-styles.004',
      concept: 'net.graphql',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Cette requête peut déclencher une requête de base de données par article.',
      context: [
        {
          type: 'code',
          language: 'graphql',
          code: '{\n  articles(premiers: 50) {\n    titre\n    auteur { nom }\n  }\n}',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "C'est le problème N+1 : le résolveur des articles fait une requête, puis le résolveur de l'auteur est appelé une fois par article. Cinquante articles donnent cinquante et une requêtes, sans que rien dans la requête GraphQL ne le laisse voir.",
        },
        {
          type: 'paragraph',
          text: "La parade est le regroupement : collecter les identifiants demandés pendant un tour de boucle d'événements et les charger en une seule requête. C'est ce que fait un chargeur par lots.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Le piège est que la performance ne dépend plus du serveur seul mais de la requête envoyée par le client. Un écran ajouté côté mobile peut faire s'écrouler une base sans qu'une ligne de serveur ait changé.",
        },
      ],
      tags: ['api', 'performance'],
    },
    {
      id: 'net.api-styles.005',
      concept: 'net.grpc',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Pourquoi gRPC n'est-il pas appelé directement depuis un navigateur ?",
      choices: [
        {
          id: 'a',
          text: "Il exige un contrôle des trames HTTP/2 que les API du navigateur n'exposent pas : il faut une passerelle",
        },
        {
          id: 'b',
          text: 'Parce que le format binaire est interdit par la politique de même origine',
        },
        { id: 'c', text: "Parce qu'il utilise UDP" },
        { id: 'd', text: "Parce qu'il n'y a pas de bibliothèque JavaScript" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "gRPC s'appuie sur HTTP/2 à un niveau de détail, notamment pour les flux bidirectionnels et les métadonnées de fin, que `fetch` ne permet pas de piloter. D'où une variante dédiée au web et une passerelle qui traduit.",
        },
        {
          type: 'paragraph',
          text: 'Son terrain est le service à service : contrat déclaré dans un fichier `.proto`, code client et serveur générés, charge binaire compacte, et flux dans les deux sens.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "L'avantage structurant est le contrat généré : le client et le serveur ne peuvent pas diverger sans que la compilation le dise. C'est la même idée qu'un type partagé, appliquée à travers le réseau.",
        },
      ],
      tags: ['api'],
    },
    {
      id: 'net.api-styles.006',
      concept: 'net.grpc',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Un format binaire comme protobuf se lit aussi facilement qu'un JSON dans l'onglet réseau.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Sans le schéma, les octets ne disent presque rien : les noms de champs ne sont pas transmis, seuls des numéros le sont. Le gain de taille vient précisément de là.',
        },
        {
          type: 'paragraph',
          text: "C'est le compromis à assumer : on perd l'inspection immédiate, les outils de débogage universels et la possibilité de rejouer un appel à la main. On gagne de la compacité et un contrat vérifié.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Pour une API interne à fort débit, le compromis est bon. Pour une API publique dont la facilité d'adoption compte plus que les octets, JSON reste souvent le choix raisonnable.",
        },
      ],
      tags: ['api'],
    },
    {
      id: 'net.api-styles.007',
      concept: 'net.idempotency',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: "À quoi sert une clé d'idempotence sur un `POST` ?",
      context: [
        {
          type: 'code',
          language: 'http',
          code: 'POST /paiements\nIdempotency-Key: 9f1c4e02-8a7b-4d31-9e5a-2c0f7b61d884',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "À ce que le serveur reconnaisse une requête rejouée et renvoie le résultat du premier appel au lieu d'agir deux fois",
        },
        { id: 'b', text: 'À authentifier la requête' },
        { id: 'c', text: 'À chiffrer le corps de la requête' },
        { id: 'd', text: 'À ordonner les requêtes entre elles' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le client génère la clé et la réutilise s'il doit réessayer. Le serveur la stocke avec la réponse produite : au second appel, il ne rejoue rien et renvoie la même réponse. Le `POST` devient sûr à réessayer.",
        },
        {
          type: 'paragraph',
          text: "C'est indispensable dès qu'une requête a un effet qu'on ne veut pas doubler : un paiement, un envoi de message, une commande. Le réseau ne permet pas de savoir si une requête sans réponse a été exécutée.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La clé doit venir du client et être liée à l'intention, pas générée à chaque tentative : une nouvelle clé par essai supprime toute la protection.",
        },
      ],
      tags: ['api', 'fiabilité'],
    },
    {
      id: 'net.api-styles.008',
      concept: 'net.idempotency',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Un délai d'attente dépassé signifie que la requête n'a pas été traitée.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Il signifie seulement qu'aucune réponse n'est arrivée à temps. La requête peut avoir été reçue, exécutée entièrement, et c'est la réponse qui s'est perdue. Le client ne peut pas distinguer les deux cas.",
        },
        {
          type: 'paragraph',
          text: "C'est pour cela que réessayer aveuglément un `POST` double parfois une commande, et que la clé d'idempotence ou une vérification préalable de l'état sont les seules sorties honnêtes.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: 'Le double prélèvement en production vient presque toujours de là : un délai dépassé, un bouton recliqué, et deux écritures que rien ne reliait.',
        },
      ],
      tags: ['api', 'fiabilité'],
    },
    {
      id: 'net.api-styles.009',
      concept: 'net.pagination',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Quel défaut la pagination par décalage a-t-elle que la pagination par curseur évite ?',
      context: [
        {
          type: 'code',
          language: 'http',
          code: 'GET /sessions?limite=20&decalage=40\nGET /sessions?limite=20&apres=c3Vq…',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Une insertion ou une suppression entre deux pages décale la liste : un élément est vu deux fois, ou jamais',
        },
        { id: 'b', text: 'Elle ne permet pas de trier les résultats' },
        { id: 'c', text: 'Elle ne fonctionne pas au-delà de cent pages' },
        { id: 'd', text: 'Elle oblige à charger la liste entière côté client' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le décalage compte des positions dans un ensemble qui bouge. Si un élément est inséré en tête pendant la lecture, tout glisse d'un rang : le dernier élément de la page précédente réapparaît. Une suppression produit l'inverse, un élément sauté.",
        },
        {
          type: 'paragraph',
          text: "Le curseur désigne un point dans l'ordre de tri, pas un rang : « ce qui vient après cet élément ». Il reste juste quoi qu'il arrive avant lui, et il s'exécute mieux, puisque la base n'a pas à parcourir et jeter les lignes sautées.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le décalage garde un avantage réel : il permet d'aller directement à la page 7 et d'afficher un nombre total. Pour un flux qu'on défile, le curseur gagne ; pour un tableau d'administration paginé, le décalage suffit.",
        },
      ],
      tags: ['api'],
    },
    {
      id: 'net.api-styles.010',
      concept: 'net.pagination',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Une pagination par curseur a besoin d'un ordre de tri stable.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Le curseur dit « reprends après cette valeur » : si deux éléments partagent la valeur triée, ou si l'ordre n'est pas déterministe, la reprise saute ou répète des éléments.",
        },
        {
          type: 'paragraph',
          text: "La parade habituelle est de trier sur une paire dont le second terme est unique, typiquement la date puis l'identifiant, et d'encoder les deux dans le curseur.",
        },
        {
          type: 'code',
          language: 'sql',
          code: 'SELECT * FROM sessions\nWHERE (terminee_le, id) < ($1, $2)\nORDER BY terminee_le DESC, id DESC\nLIMIT 20;',
        },
      ],
      tags: ['api'],
    },
  ],
};
