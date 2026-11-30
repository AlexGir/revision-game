import type { Chapter } from '../../types';

/** Node.js, HTTP sans framework : serveur natif, fetch, en-têtes, streaming. */
export const http: Chapter = {
  id: 'http',
  name: 'HTTP sans framework',
  description: 'Serveur natif, fetch et ses délais, en-têtes, réponses en flux.',
  questions: [
    {
      id: 'node.http.001',
      concept: 'node.http-server',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Pourquoi le client ne reçoit-il jamais de réponse ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "createServer((req, res) => {\n  res.statusCode = 200;\n  res.write('ok');\n}).listen(3000);",
        },
      ],
      choices: [
        { id: 'a', text: "La réponse n'est jamais terminée : il manque `res.end()`" },
        { id: 'b', text: '`res.write` ne fonctionne pas sans `res.setHeader`' },
        { id: 'c', text: '`statusCode` doit être défini après le corps' },
        { id: 'd', text: 'Le serveur écoute, mais sans `req.resume()` la requête reste bloquée' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`res` est un flux inscriptible : `write` envoie un morceau, `end` signale qu'il n'y en aura plus. Sans `end`, la connexion reste ouverte et le client attend la suite jusqu'à son propre délai d'expiration.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "res.statusCode = 200;\nres.setHeader('Content-Type', 'text/plain; charset=utf-8');\nres.end('ok'); // écrit le dernier morceau et ferme",
        },
        {
          type: 'paragraph',
          text: "C'est ce que font `res.send` et `res.json` d'Express : poser les en-têtes, écrire, terminer. Le framework ne fait pas autre chose, il le fait pour vous.",
        },
      ],
      tags: ['http'],
    },
    {
      id: 'node.http.002',
      concept: 'node.http-server',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Dans ce gestionnaire, `req.body` contient les données envoyées en POST.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "createServer((req, res) => {\n  if (req.method === 'POST') {\n    console.log(req.body);\n  }\n  res.end();\n});",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Le serveur HTTP de Node ne connaît pas `body`. La requête est un flux lisible : le corps arrive par morceaux, et c'est au programme de les rassembler. `req.body` est une invention des frameworks.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const chunks = [];\nfor await (const chunk of req) chunks.push(chunk);\nconst body = JSON.parse(Buffer.concat(chunks).toString('utf8'));",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Accumuler sans limite revient à laisser n'importe qui épuiser la mémoire du serveur. Un plafond sur le total reçu est indispensable, et c'est exactement ce que fait l'option `limit` d'`express.json`.",
        },
      ],
      tags: ['http'],
    },
    {
      id: 'node.http.003',
      concept: 'node.fetch-timeouts',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Un service tiers ne répond plus. Que fait ce code, et comment le borner ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const response = await fetch('https://api.partenaire.tld/stock');\nconst stock = await response.json();",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Il attend très longtemps : il faut un `AbortSignal.timeout()` pour fixer un délai applicatif',
        },
        { id: 'b', text: 'Il échoue au bout de 30 secondes, délai par défaut de `fetch`' },
        { id: 'c', text: 'Il relance la requête trois fois puis abandonne' },
        { id: 'd', text: "Il échoue immédiatement si l'hôte ne répond pas au premier paquet" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le `fetch` de Node n'applique aucun délai utile par défaut : les garde-fous internes se comptent en minutes. Une requête vers un service devenu muet immobilise donc le traitement, et sous charge les requêtes en attente s'accumulent.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const response = await fetch(url, { signal: AbortSignal.timeout(3_000) });\n// au-delà de 3 s : une erreur `TimeoutError`, que l'on peut traiter",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Un délai par appel sortant est la première mesure contre l'effet domino : sans lui, la panne d'un tiers devient la panne de votre service, avec un temps de réponse qui monte jusqu'à l'arrêt.",
        },
      ],
      tags: ['http', 'production'],
    },
    {
      id: 'node.http.004',
      concept: 'node.fetch-timeouts',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Le `catch` de ce code se déclenche quand le serveur répond 500.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'try {\n  const data = await fetch(url).then((r) => r.json());\n  return data;\n} catch (error) {\n  return fallback;\n}',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`fetch` ne rejette que si la requête n'a pas abouti : panne réseau, DNS, abandon. Une réponse HTTP reçue est un succès, quel que soit son code. Un 500 arrive donc dans le `then`, et c'est `r.json()` qui échouera peut-être, pour une autre raison.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'const response = await fetch(url);\nif (!response.ok) {\n  throw new Error(`HTTP ${response.status}`);\n}\nreturn response.json();',
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "C'est la différence la plus souvent oubliée entre `fetch` et les clients de la génération précédente, qui rejetaient sur les codes d'erreur. Un code migré sans y penser avale silencieusement toutes les erreurs du serveur distant.",
        },
      ],
      tags: ['http'],
    },
    {
      id: 'node.http.005',
      concept: 'node.http-headers',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Pourquoi cette ligne lève-t-elle `ERR_HTTP_HEADERS_SENT` ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "res.write(JSON.stringify(data));\nres.setHeader('Content-Type', 'application/json');\nres.end();",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Le premier `write` a déjà envoyé les en-têtes : ils ne peuvent plus changer',
        },
        {
          id: 'b',
          text: '`Content-Type` doit être posé avec `writeHead`, jamais avec `setHeader`',
        },
        { id: 'c', text: 'Parce que `res.end()` est appelé sans argument' },
        {
          id: 'd',
          text: 'Parce que `JSON.stringify` ne produit pas une valeur acceptée par `write`',
        },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Une réponse HTTP commence par sa ligne de statut et ses en-têtes. Le premier octet de corps les fige : tout ce qui les concerne doit être dit avant.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "res.writeHead(200, { 'Content-Type': 'application/json' });\nres.end(JSON.stringify(data));",
        },
        {
          type: 'paragraph',
          text: "`res.headersSent` permet de savoir où l'on en est, ce qui est utile dans un gestionnaire d'erreurs appelé à un moment imprévisible.",
        },
      ],
      tags: ['http'],
    },
    {
      id: 'node.http.006',
      concept: 'node.http-headers',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: "`req.headers['Authorization']` lit bien l'en-tête envoyé par le client.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Les noms d'en-têtes HTTP sont insensibles à la casse, et Node les met tous en minuscules dans `req.headers`. La clé avec une majuscule vaut donc `undefined`, quel que soit ce qu'a envoyé le client.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "req.headers['authorization'];       // la bonne clé\nreq.get('Authorization');            // avec Express : insensible à la casse\nres.setHeader('X-Request-Id', id);   // en écriture, la casse est libre",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "La panne est silencieuse : l'authentification échoue comme si l'en-tête n'avait pas été envoyé, et on cherche l'erreur côté client.",
        },
      ],
      tags: ['http'],
    },
    {
      id: 'node.http.007',
      concept: 'node.http-streaming',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que change le fait de ne pas poser `Content-Length` sur une réponse ?',
      choices: [
        {
          id: 'a',
          text: "Node passe en transfert par morceaux, ce qui permet de répondre sans connaître la taille d'avance",
        },
        { id: 'b', text: 'La réponse est rejetée par les navigateurs modernes' },
        { id: 'c', text: 'Le corps est tronqué au premier morceau' },
        { id: 'd', text: 'Rien : cet en-tête est purement informatif' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Sans longueur annoncée, Node emploie `Transfer-Encoding: chunked` : chaque morceau porte sa taille, et la fin est signalée par un morceau vide. C'est ce qui rend possible de streamer un export qu'on génère au fil de l'eau.",
        },
        {
          type: 'paragraph',
          text: "Le prix à payer : le client ne peut pas afficher de barre de progression, et certains intermédiaires tamponnent la réponse. Quand la taille est connue, l'annoncer reste préférable.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: 'Poser une longueur fausse est pire que ne rien poser : le client attend des octets qui ne viendront pas, ou ignore la fin du corps.',
        },
      ],
      tags: ['http', 'flux'],
    },
    {
      id: 'node.http.008',
      concept: 'node.http-streaming',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Cette réponse commence à parvenir au client avant que le fichier soit entièrement lu.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "createServer((req, res) => {\n  res.writeHead(200, { 'Content-Type': 'text/csv' });\n  createReadStream('export.csv').pipe(res);\n});",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`pipe` envoie chaque morceau dès qu'il est lu : le premier octet part presque immédiatement, et la mémoire occupée reste celle d'un tampon, pas celle du fichier.",
        },
        {
          type: 'paragraph',
          text: "C'est aussi ce qui améliore le temps de première réponse, mesuré par les navigateurs et par les sondes de supervision : il vaut mieux commencer à répondre tout de suite que finir un peu plus tôt.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Une erreur survenue en cours de lecture ne peut plus changer le statut : il est déjà parti en 200. D'où l'habitude de vérifier l'existence du fichier avant d'écrire les en-têtes, et de couper la connexion si la lecture échoue ensuite.",
        },
      ],
      tags: ['http', 'flux'],
    },
  ],
};
