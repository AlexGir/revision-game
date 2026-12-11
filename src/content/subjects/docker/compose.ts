import type { Chapter } from '../../types';

/** Docker : plusieurs conteneurs, et la mise en production. */
export const compose: Chapter = {
  id: 'compose',
  name: 'Compose et production',
  description: 'Services, sondes de santé, journaux, build ou image publiée, proxy.',
  questions: [
    {
      id: 'docker.compose.001',
      concept: 'docker.compose',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Que décrit un fichier Compose ?',
      choices: [
        {
          id: 'a',
          text: "L'état souhaité d'un ensemble de services, de leurs réseaux et de leurs volumes, pour une seule machine",
        },
        { id: 'b', text: "Les étapes de construction d'une image" },
        { id: 'c', text: 'Un orchestrateur réparti sur plusieurs machines' },
        { id: 'd', text: 'La configuration du moteur Docker' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Compose décrit un ensemble, pas une procédure : on déclare les services voulus, et `docker compose up` fait converger la machine vers cette description, en ne recréant que ce qui a changé.',
        },
        {
          type: 'paragraph',
          text: "Son périmètre est une seule machine. Répartir sur plusieurs serveurs, gérer les reprises et le déploiement progressif est le travail d'un orchestrateur, qui n'a de sens qu'au-delà d'un certain besoin.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Pour un serveur personnel qui héberge quelques sites derrière un proxy, Compose est l'outil juste : il suffit, et il se lit en entier.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.compose.002',
      concept: 'docker.compose',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "La clé `version` est nécessaire en tête d'un fichier Compose.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Elle est obsolète : la version de la spécification est déduite par l'outil, et la présence de la clé provoque un avertissement. Les fichiers récents commencent directement par `services:`.",
        },
        {
          type: 'paragraph',
          text: "C'est un vestige de l'époque où `docker-compose` était un outil séparé, écrit en Python. Aujourd'hui, `docker compose` est un sous-commande du client, et les deux syntaxes de commande ne sont pas interchangeables dans les scripts.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.compose.003',
      concept: 'docker.healthcheck',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Pourquoi le service web peut-il échouer au démarrage malgré ce `depends_on` ?',
      context: [
        {
          type: 'code',
          language: 'yaml',
          code: 'services:\n  web:\n    depends_on:\n      - db\n  db:\n    image: postgres:16',
        },
      ],
      choices: [
        {
          id: 'a',
          text: '`depends_on` attend que le conteneur soit démarré, pas que Postgres accepte les connexions',
        },
        { id: 'b', text: "Parce que l'ordre des services dans le fichier est inversé" },
        { id: 'c', text: 'Parce que `depends_on` ne fonctionne pas sans réseau déclaré' },
        { id: 'd', text: 'Parce que le service `db` doit publier son port' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Démarré n'est pas prêt. Postgres met une poignée de secondes à initialiser son cluster, pendant lesquelles le conteneur tourne déjà. Le service web se connecte trop tôt et s'arrête.",
        },
        {
          type: 'code',
          language: 'yaml',
          code: 'services:\n  web:\n    depends_on:\n      db:\n        condition: service_healthy\n  db:\n    image: postgres:16\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U postgres"]\n      interval: 5s\n      retries: 10',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La sonde reste utile même avec une reprise côté application : elle évite les faux départs, et surtout elle dit à l'extérieur si le service est en état de répondre.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.compose.004',
      concept: 'docker.healthcheck',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Une sonde de santé qui interroge la base de données est un bon choix pour un serveur web.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Une sonde qui dépend d'une autre dépendance transforme une panne de base en panne déclarée du web : le conteneur est marqué en échec, redémarré, et le problème se propage au lieu d'être circonscrit.",
        },
        {
          type: 'paragraph',
          text: "La distinction habituelle est utile : une sonde de vivacité répond « le processus fonctionne », sans toucher à rien d'extérieur. Une sonde de disponibilité peut, elle, vérifier les dépendances, pour décider si l'instance doit recevoir du trafic.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/sante', (req, res) => res.json({ statut: 'ok' })); // vivacité, sans dépendance",
        },
      ],
      tags: ['docker', 'fiabilité'],
    },
    {
      id: 'docker.compose.005',
      concept: 'docker.logs',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Où un conteneur doit-il écrire ses journaux ?',
      choices: [
        {
          id: 'a',
          text: "Sur la sortie standard et la sortie d'erreur : le moteur les collecte, et `docker logs` les rend lisibles",
        },
        { id: 'b', text: 'Dans un fichier du conteneur, pour éviter de polluer la console' },
        { id: 'c', text: 'Dans un volume dédié, obligatoirement' },
        { id: 'd', text: 'Directement dans le journal système de la machine hôte' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le conteneur n'a pas à savoir où vont ses journaux : il écrit sur ses sorties, et le pilote de journalisation du moteur décide du reste, fichier local ou service distant. C'est ce qui rend la collecte uniforme.",
        },
        {
          type: 'paragraph',
          text: 'Écrire dans un fichier interne fait disparaître les journaux à la suppression du conteneur, les rend invisibles à `docker logs`, et finit par remplir la couche inscriptible.',
        },
        {
          type: 'callout',
          variant: 'warning',
          text: 'Le pilote par défaut écrit sans limite : sur un serveur de longue vie, il faut borner la taille, sinon les journaux finissent par occuper le disque.',
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.compose.006',
      concept: 'docker.logs',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Cette configuration borne la place occupée par les journaux.',
      context: [
        {
          type: 'code',
          language: 'yaml',
          code: 'logging:\n  driver: json-file\n  options:\n    max-size: 10m\n    max-file: "3"',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: 'Trois fichiers de dix mégaoctets au maximum, en rotation : la consommation est plafonnée à trente mégaoctets par conteneur, et les plus anciennes lignes sont perdues au profit des plus récentes.',
        },
        {
          type: 'paragraph',
          text: "C'est le réglage minimal d'un serveur qu'on ne surveille pas tous les jours. Sans lui, un service bavard ou une boucle d'erreurs peut saturer le disque et faire tomber tout ce qui tourne sur la machine.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.compose.007',
      concept: 'docker.build-vs-image',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Que change le fait de déclarer `image:` au lieu de `build:` en production ?',
      choices: [
        {
          id: 'a',
          text: 'Le serveur récupère une image déjà construite et testée, au lieu de la construire lui-même',
        },
        { id: 'b', text: 'Rien : les deux clés sont équivalentes' },
        { id: 'c', text: "`image:` interdit les variables d'environnement" },
        { id: 'd', text: '`build:` est réservé aux images officielles' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Construire sur le serveur de production consomme sa mémoire et son processeur, dépend de l'accès au dépôt et au registre de paquets, et peut produire une image différente de celle qu'a testée l'intégration continue.",
        },
        {
          type: 'paragraph',
          text: 'La chaîne saine est la même partout : la CI construit, publie une image étiquetée, et le serveur ne fait que la récupérer et redémarrer. Ce qui tourne est exactement ce qui a été vérifié.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Les deux clés cohabitent utilement : `build:` pour le développement local, `image:` pour la production, dans deux fichiers Compose distincts.',
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.compose.008',
      concept: 'docker.build-vs-image',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "`docker compose up -d` suffit à mettre en ligne une nouvelle version d'une image étiquetée `latest`.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Si l'étiquette est déjà présente localement, Compose démarre l'image qu'il a sous la main : l'étiquette n'a pas changé de nom, donc rien ne le pousse à aller voir si elle désigne autre chose au registre.",
        },
        {
          type: 'code',
          language: 'bash',
          code: 'docker compose pull && docker compose up -d',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Étiqueter par l'empreinte du commit évite complètement l'ambiguïté : le fichier Compose nomme une version précise, et le déploiement devient réversible en changeant une ligne.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.compose.009',
      concept: 'docker.proxy',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Pourquoi un seul proxy occupe-t-il les ports 80 et 443 sur un serveur qui héberge plusieurs sites ?',
      choices: [
        {
          id: 'a',
          text: 'Un port ne peut être écouté que par un processus : le proxy reçoit tout et route selon le nom de domaine demandé',
        },
        {
          id: 'b',
          text: 'Pour centraliser les journaux, mais plusieurs proxys pourraient partager le port',
        },
        { id: 'c', text: 'Parce que les certificats ne peuvent être émis que par un seul service' },
        { id: 'd', text: 'Par convention Docker, sans contrainte technique' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'La contrainte est celle du système : un port ne se partage pas. Le proxy écoute donc seul, lit le nom de domaine demandé, et transmet au conteneur correspondant par le réseau interne.',
        },
        {
          type: 'paragraph',
          text: "Les applications n'ont alors aucun port publié : elles sont jointes par leur nom de service. C'est aussi là que se font les certificats et la redirection vers HTTPS, une fois pour toutes.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "D'où une règle qui coûte cher si on l'oublie sur un serveur mutualisé entre plusieurs projets : ajouter un second proxy ou lier 80 et 443 depuis un nouveau service casse tous les autres sites, pas seulement le sien.",
        },
      ],
      tags: ['docker', 'déploiement'],
    },
    {
      id: 'docker.compose.010',
      concept: 'docker.proxy',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Un service routé par un proxy doit partager un réseau avec lui.',
      context: [
        {
          type: 'code',
          language: 'yaml',
          code: 'services:\n  web:\n    networks: [proxy]\nnetworks:\n  proxy:\n    external: true',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Le proxy joint le conteneur par le réseau, pas par la machine : sans réseau commun, il ne peut pas l'atteindre, même si la règle de routage est correcte. Le symptôme est une passerelle qui répond 502 ou un service déclaré inatteignable.",
        },
        {
          type: 'paragraph',
          text: "Le réseau est déclaré `external` parce qu'il appartient au proxy et préexiste : chaque projet s'y rattache sans le créer, et un projet qui le supprimerait couperait tous les autres.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Un service peut appartenir à deux réseaux : celui du proxy pour être joint de l'extérieur, et un réseau interne privé pour parler à sa base de données, qui reste alors inaccessible depuis le proxy.",
        },
      ],
      tags: ['docker', 'déploiement'],
    },
  ],
};
