import type { Chapter } from '../../types';

/** Node.js, boucle d'événements : phases, files d'attente, blocage. */
export const eventLoop: Chapter = {
  id: 'event-loop',
  name: "Boucle d'événements",
  description: 'Phases, nextTick, microtâches, minuteurs, et ce qui bloque tout le reste.',
  questions: [
    {
      id: 'node.event-loop.001',
      concept: 'node.phases',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Dans quel ordre les deux messages sont-ils affichés ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "import { readFile } from 'node:fs';\n\nreadFile('data.json', () => {\n  setTimeout(() => console.log('timeout'), 0);\n  setImmediate(() => console.log('immediate'));\n});",
        },
      ],
      choices: [
        { id: 'a', text: '`immediate` puis `timeout`, toujours' },
        { id: 'b', text: '`timeout` puis `immediate`, toujours' },
        { id: 'c', text: "L'ordre varie d'une exécution à l'autre" },
        { id: 'd', text: "`timeout` seulement : `setImmediate` est annulé par le callback d'E/S" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Les deux minuteurs sont armés depuis un callback d'entrée-sortie, donc depuis la phase *poll*. La phase suivante est *check*, celle de `setImmediate` : elle passe avant que la boucle ne reparte sur la phase des minuteurs. Dans ce contexte, l'ordre est garanti.",
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'timers : les callbacks de `setTimeout` et `setInterval` échus',
            'poll : les entrées-sorties, où le callback ci-dessus est exécuté',
            'check : les callbacks de `setImmediate`',
            'close : les événements de fermeture, puis on recommence',
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Retenir la règle utile : depuis un callback d'E/S, `setImmediate` passe avant `setTimeout(…, 0)`. Ailleurs, ne rien supposer.",
        },
      ],
      tags: ['boucle-événements'],
    },
    {
      id: 'node.event-loop.002',
      concept: 'node.phases',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Et ici, au premier niveau d'un script, que peut-on garantir ?",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "setTimeout(() => console.log('timeout'), 0);\nsetImmediate(() => console.log('immediate'));",
        },
      ],
      choices: [
        { id: 'a', text: "Rien : l'ordre dépend de la charge de la machine au démarrage" },
        { id: 'b', text: '`immediate` passe toujours en premier' },
        { id: 'c', text: '`timeout` passe toujours en premier' },
        { id: 'd', text: 'Les deux sont exécutés dans la même phase, dans leur ordre de création' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Au premier tour de boucle, tout dépend du temps qu'a pris le démarrage du processus. Si plus d'une milliseconde s'est écoulée quand la phase des minuteurs est atteinte, le `setTimeout` est déjà échu et passe le premier ; sinon la boucle file vers *check* et `setImmediate` gagne. Le même programme peut donc alterner d'une exécution à l'autre.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Un test qui s'appuie sur cet ordre-là est instable par construction. C'est exactement le genre de test qui passe cent fois en local et échoue une fois sur dix en intégration continue, sur une machine plus chargée.",
        },
      ],
      tags: ['boucle-événements'],
    },
    {
      id: 'node.event-loop.003',
      concept: 'node.next-tick',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Quel est l'ordre d'affichage ?",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "setImmediate(() => console.log('immediate'));\nPromise.resolve().then(() => console.log('promesse'));\nprocess.nextTick(() => console.log('nextTick'));\nconsole.log('synchrone');",
        },
      ],
      choices: [
        { id: 'a', text: 'synchrone, nextTick, promesse, immediate' },
        { id: 'b', text: 'synchrone, promesse, nextTick, immediate' },
        { id: 'c', text: 'synchrone, immediate, nextTick, promesse' },
        { id: 'd', text: 'nextTick, synchrone, promesse, immediate' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le code synchrone passe d'abord. Entre deux phases de la boucle, Node vide la file de `process.nextTick` **avant** celle des microtâches de promesses. `setImmediate`, lui, attend la phase *check*.",
        },
        {
          type: 'table',
          headers: ['Mécanisme', 'Moment'],
          rows: [
            ['`process.nextTick`', 'file propre à Node, vidée en premier'],
            ['`.then`, `await`', 'microtâches, vidées juste après'],
            ['`setTimeout`', 'phase des minuteurs, au tour suivant'],
            ['`setImmediate`', 'phase check, après les entrées-sorties'],
          ],
        },
        {
          type: 'callout',
          variant: 'warning',
          text: 'Un `process.nextTick` qui se replanifie lui-même sans fin affame la boucle : ni les minuteurs ni les entrées-sorties ne reprennent la main. Le processus tourne à fond sans plus rien servir.',
        },
      ],
      tags: ['boucle-événements'],
    },
    {
      id: 'node.event-loop.004',
      concept: 'node.next-tick',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ce code affiche `b` avant `a`.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "Promise.resolve().then(() => console.log('a'));\nprocess.nextTick(() => console.log('b'));",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Malgré son nom, `process.nextTick` ne renvoie pas au tour suivant : il place le callback dans une file que Node vide en priorité, avant les microtâches de promesses. `b` sort donc avant `a`, quel que soit l'ordre d'écriture.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Dans du code applicatif, préférer `queueMicrotask` ou une promesse : même effet de report, sans la priorité spéciale ni le risque d'affamer la boucle. `nextTick` sert surtout aux bibliothèques, pour garantir qu'un gestionnaire d'événement est attaché avant qu'un événement ne parte.",
        },
      ],
      tags: ['boucle-événements'],
    },
    {
      id: 'node.event-loop.005',
      concept: 'node.blocking',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Pendant ce traitement, le serveur ne répond à aucune autre requête, même si elles sont déjà arrivées.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/report', (req, res) => {\n  let total = 0;\n  for (let i = 0; i < 5_000_000_000; i += 1) {\n    total += i;\n  }\n  res.json({ total });\n});",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "La boucle d'événements est monothread : tant que ce `for` tourne, aucun autre callback ne peut être exécuté. Les requêtes arrivent bien dans la socket, mais personne ne vient les traiter avant la fin du calcul.",
        },
        {
          type: 'paragraph',
          text: "C'est la différence de fond avec un serveur à un fil par requête : l'asynchrone de Node protège des attentes (réseau, disque), pas du calcul. Une seconde de calcul, c'est une seconde d'indisponibilité pour tout le monde.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Les coupables habituels ne ressemblent pas à des boucles : `JSON.parse` sur plusieurs mégaoctets, une expression régulière qui part en arrière-poursuite, `bcrypt` en version synchrone, ou le rendu d'un gros gabarit.",
        },
      ],
      tags: ['performance'],
    },
    {
      id: 'node.event-loop.006',
      concept: 'node.blocking',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Un point de terminaison doit redimensionner des images, ce qui prend deux secondes de calcul. Quelle approche garde le serveur réactif ?',
      choices: [
        { id: 'a', text: 'Déporter le calcul dans un `worker_thread` ou un processus séparé' },
        { id: 'b', text: 'Envelopper le calcul dans une fonction `async`' },
        { id: 'c', text: 'Appeler le calcul depuis un `setTimeout(…, 0)`' },
        { id: 'd', text: 'Entourer le calcul de `Promise.resolve().then(...)`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Seul un autre fil ou un autre processus exécute vraiment le calcul ailleurs. `worker_threads` partage la mémoire du processus et convient au calcul pur ; une file de tâches avec des processus dédiés convient si le travail peut attendre.',
        },
        {
          type: 'paragraph',
          text: "`async`, `setTimeout` et `Promise.resolve().then` ne font que *décaler* le moment du blocage : le calcul s'exécutera toujours sur la boucle principale, et la bloquera tout autant.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Découper le travail en tranches et rendre la main entre chacune garde le serveur réactif sans fil supplémentaire, mais rallonge le traitement et complique le code : à réserver aux cas où un worker n'est pas envisageable.",
        },
      ],
      tags: ['performance'],
    },
    {
      id: 'node.event-loop.007',
      concept: 'node.timers',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: '`setTimeout(fn, 100)` garantit que `fn` sera appelée exactement 100 ms plus tard.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Le délai est un minimum, pas un rendez-vous. `fn` est planifiée pour la première phase des minuteurs qui suit l'échéance : si la boucle est occupée ailleurs, elle attendra d'autant plus.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'const start = Date.now();\nsetTimeout(() => console.log(Date.now() - start), 100);\n\n// Un calcul de 400 ms juste après : le minuteur affichera ~400, pas 100.\nconst end = Date.now() + 400;\nwhile (Date.now() < end) {}',
        },
        {
          type: 'callout',
          variant: 'warning',
          text: 'Conséquence pour un `setInterval` : les exécutions dérivent. Pour une tâche cadencée, mesurer le temps réellement écoulé plutôt que de compter les tours.',
        },
      ],
      tags: ['minuteurs'],
    },
    {
      id: 'node.event-loop.008',
      concept: 'node.timers',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Ce script ne se termine jamais. Pourquoi, et comment le corriger ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const timer = setInterval(() => {\n  checkHealth();\n}, 30_000);\n\nawait runMigration();\nconsole.log('migration terminée');",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Un minuteur actif garde le processus en vie : appeler `clearInterval(timer)`, ou `timer.unref()`',
        },
        { id: 'b', text: '`await` au premier niveau empêche le processus de se terminer' },
        { id: 'c', text: 'Il manque un `process.exit(0)` : tout script doit en avoir un' },
        {
          id: 'd',
          text: '`setInterval` doit être arrêté par `clearTimeout`, pas par `clearInterval`',
        },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Node s'arrête quand il n'a plus rien à faire. Un `setInterval` est un travail permanent : tant qu'il n'est pas annulé, la boucle a une raison de tourner et le processus reste en vie.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'clearInterval(timer);   // on arrête le minuteur\ntimer.unref();          // ou : il tourne, mais ne retient plus le processus',
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Même symptôme avec un serveur HTTP qu'on oublie de fermer, un abonnement à une file de messages ou une connexion de base de données laissée ouverte : un script d'administration qui « ne rend jamais la main » a presque toujours une poignée oubliée.",
        },
      ],
      tags: ['minuteurs', 'processus'],
    },
  ],
};
