import type { Chapter } from '../../types';

/** Node.js, performance et mémoire. */
export const performance: Chapter = {
  id: 'performance',
  name: 'Performance et mémoire',
  description: 'Fuites par écouteurs, allocation de buffers, caches sans borne, mesure.',
  questions: [
    {
      id: 'node.performance.001',
      concept: 'node.leaks-listeners',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Pourquoi la mémoire de ce serveur grimpe-t-elle sans jamais redescendre ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const bus = new EventEmitter();\n\napp.get('/updates', (req, res) => {\n  bus.on('change', (payload) => {\n    res.write(`data: ${JSON.stringify(payload)}\\n\\n`);\n  });\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Chaque requête ajoute un écouteur qui n'est jamais retiré, et retient la réponse avec lui",
        },
        { id: 'b', text: '`EventEmitter` garde un historique de tous les événements émis' },
        {
          id: 'c',
          text: "`res.write` met les données en tampon tant que `res.end` n'est pas appelé",
        },
        { id: 'd', text: 'Parce que le ramasse-miettes ne tourne pas sur les objets globaux' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "L'émetteur vit aussi longtemps que le processus. Chaque requête lui accroche une fermeture qui capture `res`, et plus rien ne peut être libéré : ni l'écouteur, ni la réponse, ni ce qu'elle référence.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const onChange = (payload) => res.write(`data: ${JSON.stringify(payload)}\\n\\n`);\nbus.on('change', onChange);\n\nres.on('close', () => bus.off('change', onChange)); // indispensable",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Règle simple : tout abonnement posé dans le traitement d'une requête doit être retiré à sa fermeture. C'est la fuite la plus courante dans un service de longue durée.",
        },
      ],
      tags: ['performance', 'mémoire'],
    },
    {
      id: 'node.performance.002',
      concept: 'node.leaks-listeners',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "L'avertissement « MaxListenersExceededWarning: 11 listeners added » signale presque toujours une fuite.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Le seuil de onze écouteurs n'a rien de magique : c'est une alarme, posée là parce qu'au-delà, le cas le plus fréquent est un abonnement qui s'empile à chaque requête ou à chaque reconnexion.",
        },
        {
          type: 'paragraph',
          text: "Il arrive qu'un composant ait légitimement besoin de davantage d'écouteurs. On le dit alors explicitement, pour cet émetteur-là, plutôt que de faire taire l'alarme partout.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'bus.setMaxListeners(50); // un choix assumé, local, et commenté',
        },
      ],
      tags: ['performance', 'mémoire'],
    },
    {
      id: 'node.performance.003',
      concept: 'node.buffer-allocation',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que contient un buffer créé par `Buffer.allocUnsafe(1024)` ?',
      choices: [
        {
          id: 'a',
          text: "De la mémoire non réinitialisée, qui peut contenir des restes d'autres données du processus",
        },
        { id: 'b', text: 'Des zéros, comme `Buffer.alloc`, mais alloués plus vite' },
        { id: 'c', text: 'Des octets aléatoires issus du générateur cryptographique' },
        { id: 'd', text: "Rien : le buffer est vide tant que rien n'y est écrit" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`allocUnsafe` saute l'étape de remise à zéro, ce qui le rend plus rapide. Le contenu initial est donc ce qui se trouvait là avant : potentiellement des fragments de requêtes, de clés ou de mots de passe passés par ce processus.",
        },
        {
          type: 'paragraph',
          text: "Il n'est acceptable que si l'on écrit immédiatement sur toute la zone, par exemple avant de la remplir depuis un flux. Dans tous les autres cas, `Buffer.alloc` est le choix par défaut.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Renvoyer un `allocUnsafe` partiellement rempli à un client, c'est lui envoyer de la mémoire du serveur. Des fuites de données réelles ont eu cette cause exacte.",
        },
      ],
      tags: ['mémoire', 'sécurité'],
    },
    {
      id: 'node.performance.004',
      concept: 'node.buffer-allocation',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: '`Buffer.alloc(n)` garantit un contenu entièrement à zéro.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`alloc` remplit la zone de zéros avant de la rendre. C'est un peu plus lent, et c'est la raison pour laquelle il faut une bonne raison de choisir l'autre.",
        },
        {
          type: 'table',
          headers: ['Appel', 'Contenu initial', 'Quand'],
          rows: [
            ['`Buffer.alloc(n)`', 'zéros', 'par défaut'],
            ['`Buffer.allocUnsafe(n)`', 'mémoire telle quelle', 'remplissage immédiat et total'],
            ['`Buffer.from(data)`', 'copie de `data`', 'depuis une chaîne ou un tableau'],
          ],
        },
      ],
      tags: ['mémoire'],
    },
    {
      id: 'node.performance.005',
      concept: 'node.memory-growth',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ce cache finit par faire tomber le processus. Que lui manque-t-il ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'const cache = new Map();\n\nexport async function getUser(id) {\n  if (!cache.has(id)) {\n    cache.set(id, await db.user.findUnique({ where: { id } }));\n  }\n  return cache.get(id);\n}',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Une borne : taille maximale, expiration, ou éviction des entrées les plus anciennes',
        },
        { id: 'b', text: 'Un `await` manquant devant `cache.get`' },
        { id: 'c', text: 'Un nettoyage par le ramasse-miettes, qui ne traite pas les `Map`' },
        { id: 'd', text: 'Un passage en `WeakMap`, seul moyen de mettre en cache des objets' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une `Map` qui ne perd jamais d'entrée est une fuite écrite en toutes lettres : elle grandit avec le nombre d'identifiants distincts vus depuis le démarrage, et rien ne la fait redescendre.",
        },
        {
          type: 'paragraph',
          text: "Un cache a besoin de trois décisions : combien d'entrées au maximum, pendant combien de temps, et laquelle part quand c'est plein. Sans ces trois réponses, ce n'est pas un cache.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: '`WeakMap` ne résout pas ce cas : ses clés doivent être des objets, et un identifiant est une chaîne. Elle sert à attacher des données à un objet, pas à borner un cache.',
        },
      ],
      tags: ['mémoire'],
    },
    {
      id: 'node.performance.006',
      concept: 'node.memory-growth',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Une consommation mémoire qui monte puis redescend brutalement est le signe d'une fuite.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "C'est au contraire le profil normal : la mémoire monte entre deux passages du ramasse-miettes, puis retombe. Ce qui signale une fuite, c'est un plancher qui monte d'un cycle à l'autre et ne revient jamais à son niveau initial.",
        },
        {
          type: 'paragraph',
          text: "D'où la méthode : observer la mémoire après plusieurs collectes, sur une durée, plutôt qu'un instantané. Deux empreintes du tas prises à une heure d'écart, puis comparées, désignent le type d'objet qui s'accumule.",
        },
      ],
      tags: ['mémoire'],
    },
    {
      id: 'node.performance.007',
      concept: 'node.measuring',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Comment mesurer correctement la durée d'une opération ?",
      choices: [
        {
          id: 'a',
          text: "`performance.now()`, une horloge monotone insensible aux changements d'heure",
        },
        { id: 'b', text: '`Date.now()`, qui donne la milliseconde' },
        { id: 'c', text: '`new Date()`, puis une soustraction de dates' },
        { id: 'd', text: '`process.uptime()`, en prenant la différence' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`Date.now()` suit l'horloge du système : une synchronisation réseau ou un changement d'heure peut la faire reculer, et produire une durée négative. `performance.now()` est monotone et plus fine que la milliseconde.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { performance } from 'node:perf_hooks';\n\nconst start = performance.now();\nawait work();\nconst ms = performance.now() - start;",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Mesurer une fois ne dit presque rien : le compilateur à la volée a besoin de plusieurs passages pour optimiser, et la première exécution est toujours la plus lente. Une moyenne sur plusieurs itérations, après un échauffement, est le minimum.',
        },
      ],
      tags: ['performance'],
    },
    {
      id: 'node.performance.008',
      concept: 'node.measuring',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: '`process.memoryUsage().heapUsed` donne la mémoire totale occupée par le processus.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: '`heapUsed` ne compte que les objets JavaScript vivants dans le tas. La mémoire vue par le système est `rss`, qui ajoute le code, la pile, les buffers hors tas et ce que les modules natifs allouent de leur côté.',
        },
        {
          type: 'table',
          headers: ['Champ', "Ce qu'il mesure"],
          rows: [
            ['`rss`', 'tout ce que le système attribue au processus'],
            ['`heapTotal`', 'le tas réservé par V8'],
            ['`heapUsed`', 'la part du tas réellement occupée'],
            ['`external`', 'la mémoire liée aux objets C++, buffers compris'],
          ],
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Un conteneur tué pour dépassement de mémoire l'est sur la base de `rss`, jamais de `heapUsed`. Surveiller le mauvais indicateur donne des graphiques rassurants jusqu'à l'arrêt brutal.",
        },
      ],
      tags: ['performance', 'mémoire'],
    },
  ],
};
