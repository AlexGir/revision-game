import type { Chapter } from '../../types';

/** Node.js, erreurs et cycle de vie du processus. */
export const errors: Chapter = {
  id: 'errors',
  name: 'Erreurs et processus',
  description: 'Rejets non gérés, événement error, callbacks à erreur première, arrêt propre.',
  questions: [
    {
      id: 'node.errors.001',
      concept: 'node.unhandled-rejection',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Sur Node 22, une promesse rejetée sans aucun `catch` termine le processus avec un code non nul.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Depuis Node 15, le comportement par défaut d'un rejet non géré est `throw` : le processus affiche l'erreur et s'arrête. Avant, il se contentait d'un avertissement, et des services tournaient des semaines avec des erreurs invisibles.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "async function main() {\n  fetchUser(); // pas de await, pas de catch\n}\nmain();\n// [UnhandledPromiseRejection] … le processus s'arrête",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Sous un orchestrateur qui redémarre le service, c'est un bon comportement : mieux vaut un redémarrage visible qu'un processus dans un état inconnu. Encore faut-il que les journaux soient lus.",
        },
      ],
      tags: ['erreurs'],
    },
    {
      id: 'node.errors.002',
      concept: 'node.unhandled-rejection',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Pourquoi ce code laisse-t-il échapper une erreur ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.post('/orders', async (req, res) => {\n  try {\n    createOrder(req.body); // fonction async, sans await\n    res.status(201).end();\n  } catch (error) {\n    res.status(500).end();\n  }\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Sans `await`, le `try` est déjà terminé quand la promesse est rejetée : le `catch` ne voit rien',
        },
        { id: 'b', text: "Parce qu'un `try/catch` ne fonctionne pas dans une fonction `async`" },
        { id: 'c', text: 'Parce que `res.status(201)` doit être appelé après la création' },
        { id: 'd', text: "Parce qu'`express` remplace le `catch` par son propre gestionnaire" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`try/catch` attrape ce qui est lancé pendant son exécution. Sans `await`, l'appel rend la main immédiatement, le bloc se termine, la réponse part avec un 201, et le rejet survient plus tard : il devient un rejet non géré qui tue le processus.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'await createOrder(req.body); // le rejet redevient une exception attrapable',
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Le client reçoit un 201 pour une commande qui n'existe pas. C'est la forme la plus coûteuse de ce bug : la panne est invisible côté appelant.",
        },
      ],
      tags: ['erreurs', 'async-await'],
    },
    {
      id: 'node.errors.003',
      concept: 'node.emitter-errors',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Un `EventEmitter` qui émet `error` sans qu'aucun écouteur n'y soit attaché fait planter le processus.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`error` est le seul nom d'événement traité spécialement : sans écouteur, l'émetteur lance l'erreur, et comme elle part d'un callback asynchrone, aucun `try/catch` ne l'entoure. Le processus s'arrête sur une exception non capturée.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const stream = createReadStream('absent.txt');\nstream.on('data', () => {});\n// Sans ce qui suit, ENOENT fait tomber le processus :\nstream.on('error', (error) => console.error(error.code));",
        },
        {
          type: 'paragraph',
          text: "C'est la raison d'être de `pipeline` et de `stream.once('error', …)` : tout flux, tout socket, tout client de base de données est un émetteur, et chacun a besoin de son écouteur.",
        },
      ],
      tags: ['erreurs', 'événements'],
    },
    {
      id: 'node.errors.004',
      concept: 'node.emitter-errors',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Ce serveur tombe régulièrement sur `ECONNRESET`. Que lui manque-t-il ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const server = net.createServer((socket) => {\n  socket.on('data', (chunk) => handle(chunk));\n  socket.write('hello');\n});\n\nserver.listen(4000);",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Un écouteur `error` sur chaque socket : une connexion coupée par le client émet une erreur que personne n'attrape",
        },
        { id: 'b', text: 'Un `try/catch` autour de `socket.write`' },
        { id: 'c', text: "Un `process.on('uncaughtException')` pour ignorer ces erreurs" },
        { id: 'd', text: 'Un appel à `server.setTimeout()` pour fermer les connexions mortes' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un client qui disparaît brutalement fait émettre `error` au socket. Sans écouteur, c'est le processus entier qui tombe, pour un incident parfaitement ordinaire sur un réseau.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "socket.on('error', (error) => {\n  if (error.code !== 'ECONNRESET') log.warn({ error }, 'socket');\n});",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "`uncaughtException` n'est pas une réponse : il attrape tout, y compris les bugs véritables, et laisse le processus dans un état dont on ne sait plus rien. Il sert à journaliser avant de s'arrêter, pas à continuer.",
        },
      ],
      tags: ['erreurs', 'réseau'],
    },
    {
      id: 'node.errors.005',
      concept: 'node.error-first',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quel est le bug de ce callback ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "readFile('config.json', (error, data) => {\n  if (error) {\n    console.error(error);\n  }\n  const config = JSON.parse(data);\n  start(config);\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Il manque un `return` après le traitement de l'erreur : la suite s'exécute avec `data` à `undefined`",
        },
        { id: 'b', text: '`readFile` ne renvoie jamais `error` en premier argument' },
        { id: 'c', text: 'Il faut entourer `JSON.parse` de `try/catch`, et rien de plus' },
        { id: 'd', text: '`data` doit être converti avec `data.toString()` avant tout usage' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Dans la convention à erreur première, journaliser ne suffit pas : il faut interrompre. Sans `return`, l'exécution continue et `JSON.parse(undefined)` lève une seconde erreur, cette fois dans un callback, donc non capturable par l'appelant.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "readFile('config.json', (error, data) => {\n  if (error) {\n    console.error(error);\n    return;        // la ligne qui manquait\n  }\n  start(JSON.parse(data));\n});",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La version promise supprime le piège : `await readFile(...)` rejette, et le `try/catch` interrompt naturellement. C'est l'argument principal pour préférer `node:fs/promises` dans du code neuf.",
        },
      ],
      tags: ['erreurs', 'callbacks'],
    },
    {
      id: 'node.errors.006',
      concept: 'node.error-first',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Le `catch` de ce code attrape bien `ENOENT`.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "try {\n  readFile('absent.txt', (error, data) => {\n    if (error) throw error;\n    use(data);\n  });\n} catch (error) {\n  console.error('rattrapé');\n}",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Le `try` n'entoure que l'**appel** à `readFile`, qui rend la main aussitôt. Le callback est exécuté bien plus tard, depuis la boucle d'événements, avec une pile d'appels qui n'a plus rien à voir : le `throw` remonte jusqu'à `uncaughtException` et arrête le processus.",
        },
        {
          type: 'paragraph',
          text: 'Règle générale : un `try/catch` ne traverse jamais une frontière asynchrone, sauf avec `await`, qui recoud justement les deux piles.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { readFile } from 'node:fs/promises';\n\ntry {\n  use(await readFile('absent.txt'));\n} catch (error) {\n  console.error('rattrapé'); // cette fois, oui\n}",
        },
      ],
      tags: ['erreurs', 'callbacks'],
    },
    {
      id: 'node.errors.007',
      concept: 'node.process-exit',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Ce script peut terminer sans avoir écrit la totalité du fichier.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "writeFile('report.csv', hugeContent)\n  .then(() => console.log('écrit'))\n  .catch(() => process.exitCode = 1);\n\nprocess.exit(0);",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`process.exit()` arrête le processus **immédiatement** : les opérations asynchrones en cours sont abandonnées là où elles en sont, et les écritures encore en file d'attente ne partiront jamais. Le fichier peut rester vide ou tronqué.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "process.exitCode = 1; // le processus s'arrêtera avec ce code, une fois son travail fini\n// plutôt que process.exit(1), qui coupe tout de suite",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Le même piège vaut pour les journaux : un `console.log` suivi d'un `process.exit()` peut ne jamais atteindre le terminal quand la sortie est redirigée vers un fichier ou un tuyau, où l'écriture est asynchrone.",
        },
      ],
      tags: ['processus'],
    },
    {
      id: 'node.errors.008',
      concept: 'node.process-exit',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "Un conteneur reçoit `SIGTERM` lors d'un déploiement. Comment s'arrêter sans couper les requêtes en cours ?",
      choices: [
        {
          id: 'a',
          text: "Écouter `SIGTERM`, appeler `server.close()` pour cesser d'accepter, laisser finir les requêtes en cours, puis sortir",
        },
        { id: 'b', text: 'Appeler `process.exit(0)` dès réception du signal' },
        { id: 'c', text: 'Ignorer le signal : Docker attend que le processus se termine seul' },
        {
          id: 'd',
          text: 'Rediriger les nouvelles requêtes avec un 503 et garder le processus en vie',
        },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`server.close()` arrête l'acceptation de nouvelles connexions et laisse les requêtes en vol se terminer. On ferme ensuite les ressources (base, files), puis on laisse le processus s'éteindre de lui-même.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "process.on('SIGTERM', async () => {\n  server.close(async () => {\n    await db.end();\n    process.exitCode = 0;\n  });\n  // filet de sécurité : au-delà du délai, on force\n  setTimeout(() => process.exit(1), 10_000).unref();\n});",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Sans ce traitement, l'orchestrateur attend son délai de grâce puis envoie `SIGKILL` : les requêtes en cours sont coupées net, et chaque déploiement produit son lot d'erreurs côté client.",
        },
      ],
      tags: ['processus', 'production'],
    },
  ],
};
