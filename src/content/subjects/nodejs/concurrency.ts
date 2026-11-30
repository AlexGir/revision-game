import type { Chapter } from '../../types';

/** Node.js, concurrence : fils, processus, parallélisme borné, accès concurrents. */
export const concurrency: Chapter = {
  id: 'concurrency',
  name: 'Concurrence',
  description: 'Workers, cluster, parallélisme borné, états modifiés par deux chemins à la fois.',
  questions: [
    {
      id: 'node.concurrency.001',
      concept: 'node.worker-threads',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Dans quel cas un `worker_thread` apporte-t-il quelque chose ?',
      choices: [
        {
          id: 'a',
          text: "Un calcul long et synchrone, comme un redimensionnement d'image ou un chiffrement",
        },
        { id: 'b', text: 'Un appel réseau lent vers un service tiers' },
        { id: 'c', text: 'Une lecture de gros fichier sur le disque' },
        { id: 'd', text: 'Une requête SQL qui met plusieurs secondes' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Les trois autres cas sont des **attentes** : Node les traite déjà sans bloquer, et les déplacer dans un fil n'accélère rien. Un worker ne sert qu'à déporter du travail qui occupe réellement le processeur.",
        },
        {
          type: 'paragraph',
          text: "La question à se poser est toujours la même : pendant cette opération, la boucle d'événements peut-elle faire autre chose ? Si oui, il n'y a rien à déporter.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: 'Un worker coûte une dizaine de mégaoctets et quelques dizaines de millisecondes au démarrage. En créer un par requête annule le bénéfice : on les garde dans un pool.',
        },
      ],
      tags: ['concurrence', 'performance'],
    },
    {
      id: 'node.concurrency.002',
      concept: 'node.worker-threads',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Dans ce worker, `cache` est le même objet que dans le fil principal.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          filename: 'main.js',
          code: "export const cache = new Map();\nnew Worker('./worker.js');",
        },
        {
          type: 'code',
          language: 'javascript',
          filename: 'worker.js',
          code: "import { cache } from './main.js';\ncache.set('x', 1);",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Chaque worker a son propre environnement JavaScript : les modules y sont réévalués, et les objets sont des copies indépendantes. Écrire dans ce `cache` ne change rien pour le fil principal.',
        },
        {
          type: 'paragraph',
          text: 'La communication passe par des messages, qui sont copiés, ou par un `SharedArrayBuffer` pour de la mémoire réellement partagée. Rien ne se partage par simple import.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Cette isolation est une bonne nouvelle : elle supprime d'emblée toute une classe de bugs de concurrence qui font la difficulté du multifil dans d'autres langages.",
        },
      ],
      tags: ['concurrence'],
    },
    {
      id: 'node.concurrency.003',
      concept: 'node.cluster',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Que gagne-t-on à lancer une API Express avec `cluster` sur une machine à quatre cœurs ?',
      choices: [
        {
          id: 'a',
          text: 'Quatre processus qui se partagent le même port et traitent les requêtes en parallèle',
        },
        { id: 'b', text: 'Un seul processus, quatre fois plus rapide sur chaque requête' },
        { id: 'c', text: 'Une mémoire partagée entre les processus, donc un cache commun' },
        { id: 'd', text: 'Un redémarrage automatique en cas de panne, sans configuration' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`cluster` crée plusieurs processus qui acceptent les connexions sur le même port. Chaque requête reste traitée par un seul d'entre eux, à la même vitesse : ce qui augmente, c'est le nombre de requêtes servies à la fois.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Rien n'est partagé entre les processus : une session en mémoire, un cache local ou un compteur deviennent incohérents d'un processus à l'autre. Tout état partagé doit sortir du processus, dans Redis ou dans la base.",
        },
        {
          type: 'paragraph',
          text: 'En pratique, lancer plusieurs conteneurs derrière le proxy fait la même chose, avec une supervision et des redémarrages déjà en place.',
        },
      ],
      tags: ['concurrence', 'production'],
    },
    {
      id: 'node.concurrency.004',
      concept: 'node.cluster',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Passer un script de calcul en `cluster` réduit le temps d'une opération unique et longue.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Un calcul qui n'est pas découpé reste exécuté par un seul processus, du début à la fin. Le parallélisme ne fait rien tout seul : il faut partager le travail en morceaux indépendants, les distribuer, puis rassembler les résultats.",
        },
        {
          type: 'paragraph',
          text: '`cluster` est pensé pour répartir des **requêtes** indépendantes, pas pour découper une tâche. Pour cela, ce sont les `worker_threads` et un découpage explicite qui conviennent.',
        },
      ],
      tags: ['concurrence'],
    },
    {
      id: 'node.concurrency.005',
      concept: 'node.concurrency-limit',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que reproche-t-on à ce code sur une liste de dix mille identifiants ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'const users = await Promise.all(ids.map((id) => fetchUser(id)));',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Dix mille requêtes partent en même temps : l'API distante refuse, et la mémoire enfle",
        },
        { id: 'b', text: 'Les requêtes sont exécutées une par une, ce qui est très lent' },
        { id: 'c', text: '`Promise.all` ne peut pas traiter plus de mille promesses' },
        { id: 'd', text: 'Le résultat arrive dans un ordre imprévisible' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`map` crée les dix mille promesses d'un coup, donc lance les dix mille appels. On récolte des erreurs de limitation de débit, des descripteurs épuisés, et un pic de mémoire pour garder toutes les réponses.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'const results = [];\nconst CONCURRENCE = 10;\n\nfor (let i = 0; i < ids.length; i += CONCURRENCE) {\n  const lot = ids.slice(i, i + CONCURRENCE);\n  results.push(...(await Promise.all(lot.map(fetchUser))));\n}',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Les lots successifs sont la solution la plus simple ; une file à parallélisme borné est plus efficace, parce qu'elle relance un appel dès qu'un autre se termine au lieu d'attendre le lot entier.",
        },
      ],
      tags: ['concurrence', 'performance'],
    },
    {
      id: 'node.concurrency.006',
      concept: 'node.concurrency-limit',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Dans ce code, les deux appels partent avant la ligne `Promise.all`.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'const a = fetchUser(1);\nconst b = fetchOrders(1);\n\nconst [user, orders] = await Promise.all([a, b]);',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Une promesse démarre son travail au moment où elle est **créée**, pas quand on l'attend. Les deux appels sont donc déjà en vol, et `Promise.all` ne fait qu'attendre leurs résultats.",
        },
        {
          type: 'paragraph',
          text: "C'est ce qui rend ce style équivalent à `Promise.all([fetchUser(1), fetchOrders(1)])`, et ce qui explique qu'un `await` posé trop tôt sérialise sans qu'on s'en aperçoive.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Corollaire désagréable : si l'une des deux rejette avant le `Promise.all`, le rejet est d'abord non géré. C'est précisément le cas que `Promise.allSettled` ou un `catch` posé à la création évitent.",
        },
      ],
      tags: ['concurrence'],
    },
    {
      id: 'node.concurrency.007',
      concept: 'node.race-conditions',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Deux requêtes appellent cette fonction en même temps. Que peut-il arriver ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "async function incrementCounter() {\n  const data = JSON.parse(await readFile('stats.json', 'utf8'));\n  data.views += 1;\n  await writeFile('stats.json', JSON.stringify(data));\n}",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Les deux lisent la même valeur et écrivent le même résultat : une vue est perdue',
        },
        { id: 'b', text: 'Rien : Node étant monothread, les deux appels sont sérialisés' },
        { id: 'c', text: 'Le fichier est corrompu par deux écritures simultanées' },
        { id: 'd', text: 'La seconde écriture échoue avec `EBUSY`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Chaque `await` rend la main : la seconde requête peut lire avant que la première ait écrit. Les deux partent de 41, écrivent 42, et un passage disparaît. C'est la mise à jour perdue, classique de tout accès concurrent.",
        },
        {
          type: 'paragraph',
          text: "Le monothread ne protège que du code **synchrone** : entre deux `await`, tout peut s'intercaler.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Les réponses tiennent dans la couche de stockage : un incrément atomique en base, une contrainte d'unicité, une transaction. Lire, modifier et réécrire depuis l'application ne se sécurise pas sans verrou.",
        },
      ],
      tags: ['concurrence'],
    },
    {
      id: 'node.concurrency.008',
      concept: 'node.race-conditions',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Ce contrôle garantit qu'une seule inscription sera créée pour une adresse donnée.",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'const existing = await db.user.findUnique({ where: { email } });\nif (existing) throw new ConflictError();\n\nawait db.user.create({ data: { email } });',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Deux requêtes simultanées peuvent passer le test avant que l'une ait créé la ligne : les deux croient l'adresse libre, et deux comptes sont créés. La fenêtre est courte, ce qui rend le bug rare et difficile à reproduire.",
        },
        {
          type: 'paragraph',
          text: "La seule garantie vient de la base : une contrainte d'unicité sur la colonne. Le code tente alors la création et traite l'erreur de violation comme un conflit.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "try {\n  await db.user.create({ data: { email } });\n} catch (error) {\n  if (error.code === 'P2002') throw new ConflictError(); // violation d'unicité\n  throw error;\n}",
        },
      ],
      tags: ['concurrence', 'base-de-données'],
    },
  ],
};
