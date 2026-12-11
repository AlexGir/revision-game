import type { Chapter } from '../../types';

/** Express en production : proxy, CORS, arrêt propre, forme des réponses. */
export const production: Chapter = {
  id: 'production',
  name: 'Mise en production',
  description: 'Derrière un reverse proxy, CORS, arrêt propre, forme des réponses.',
  questions: [
    {
      id: 'express.production.001',
      concept: 'express.trust-proxy',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "L'application tourne derrière un reverse proxy. Pourquoi `req.ip` vaut-il toujours la même adresse ?",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.use((req, res, next) => {\n  log.info({ ip: req.ip }, 'requête'); // toujours 172.18.0.1\n  next();\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "C'est l'adresse du proxy : sans `app.set('trust proxy', …)`, Express ignore l'en-tête `X-Forwarded-For`",
        },
        { id: 'b', text: '`req.ip` est obsolète, il faut lire `req.connection.remoteAddress`' },
        { id: 'c', text: 'Le proxy doit être configuré pour retirer les en-têtes `X-Forwarded-*`' },
        { id: 'd', text: 'Express met en cache la première adresse vue au démarrage' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le serveur ne voit que son interlocuteur direct, c'est-à-dire le proxy. L'adresse d'origine du client est dans `X-Forwarded-For`, mais Express refuse de la croire tant qu'on ne lui a pas dit à qui faire confiance, et il a raison : cet en-tête se falsifie en une ligne.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "app.set('trust proxy', 1); // un seul proxy devant l'application\n// ou, plus précis : app.set('trust proxy', 'loopback, 172.18.0.0/16');",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Ne jamais mettre `true` sur une application exposée directement : cela revient à croire n'importe quel client sur parole. La valeur doit décrire l'infrastructure réelle, c'est-à-dire le nombre ou les adresses des proxys effectivement placés devant.",
        },
      ],
      tags: ['production', 'proxy'],
    },
    {
      id: 'express.production.002',
      concept: 'express.trust-proxy',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Déployée derrière un proxy sans `trust proxy`, cette limitation bloque tous les utilisateurs en même temps.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'app.use(rateLimit({ windowMs: 60_000, limit: 100, keyGenerator: (req) => req.ip }));',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Toutes les requêtes semblent venir du proxy : elles partagent la même clé, donc le même compteur. Cent requêtes au total suffisent à bloquer l'ensemble des visiteurs, et un seul utilisateur actif peut faire tomber le service pour les autres.",
        },
        {
          type: 'paragraph',
          text: "Le symétrique est tout aussi fâcheux : avec un `trust proxy` trop permissif, n'importe qui falsifie `X-Forwarded-For` et obtient un compteur neuf à chaque requête, ce qui rend la limitation inopérante.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La vérification tient en une requête : journaliser `req.ip` en production et regarder si les adresses varient d'un client à l'autre.",
        },
      ],
      tags: ['production', 'proxy'],
    },
    {
      id: 'express.production.003',
      concept: 'express.cors',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Le navigateur signale une erreur CORS sur un `PATCH` avec un en-tête `Authorization`, alors que le `GET` passe. Que manque-t-il ?',
      choices: [
        {
          id: 'a',
          text: "Autoriser la méthode et l'en-tête dans la réponse au préalable `OPTIONS`",
        },
        { id: 'b', text: 'Un en-tête `Access-Control-Allow-Origin` sur la réponse du `PATCH`' },
        { id: 'c', text: 'Passer le `PATCH` en `POST` : seules quatre méthodes sont autorisées' },
        { id: 'd', text: "Désactiver le cache du navigateur, qui garde l'ancienne politique" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un `GET` simple part sans préalable. Dès qu'une requête sort du cadre « simple », par sa méthode ou par un en-tête comme `Authorization`, le navigateur envoie d'abord un `OPTIONS` et n'exécute la vraie requête que si la réponse autorise explicitement la méthode et les en-têtes demandés.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "app.use(cors({\n  origin: 'https://app.example.com',\n  methods: ['GET', 'POST', 'PATCH', 'DELETE'],\n  allowedHeaders: ['Content-Type', 'Authorization'],\n  credentials: true,\n}));",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Avec `credentials: true`, l'origine ne peut pas être `*` : la norme l'interdit, et le navigateur refuse la réponse sans que le serveur ne voie quoi que ce soit d'anormal dans ses journaux.",
        },
      ],
      tags: ['production', 'cors'],
    },
    {
      id: 'express.production.004',
      concept: 'express.cors',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Une politique CORS restrictive empêche un script de lire cette API hors navigateur.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "CORS est une règle appliquée « par le navigateur », pour protéger l'utilisateur d'un site tiers qui ferait des requêtes en son nom. Un `curl`, un script Node ou un client mobile l'ignorent complètement : la requête part et la réponse arrive.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Confondre CORS et contrôle d'accès est une erreur courante et coûteuse : une API « protégée par CORS » est une API publique. L'autorisation se joue avec un jeton vérifié côté serveur, et rien d'autre.",
        },
      ],
      tags: ['production', 'cors', 'sécurité'],
    },
    {
      id: 'express.production.005',
      concept: 'express.shutdown',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Comment arrêter proprement une application Express ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const app = express();\napp.listen(3000);\n\nprocess.on('SIGTERM', () => {\n  // ?\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Garder la valeur renvoyée par `app.listen()` et appeler `close()` dessus',
        },
        { id: 'b', text: 'Appeler `app.close()`' },
        { id: 'c', text: 'Appeler `app.disable("listen")`' },
        { id: 'd', text: 'Rien à faire : Express gère les signaux tout seul' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`app` n'est qu'un gestionnaire de requêtes, il n'a pas de méthode d'arrêt. C'est `app.listen()` qui crée le serveur HTTP de Node et le renvoie : c'est lui qu'il faut garder et fermer.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const server = app.listen(3000);\n\nprocess.on('SIGTERM', () => {\n  server.close(() => {\n    // plus aucune nouvelle connexion, les requêtes en cours ont fini\n  });\n});",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Garder cette référence sert aussi aux tests : c'est elle qu'on ferme entre deux cas pour ne pas laisser un port occupé et une suite qui ne se termine jamais.",
        },
      ],
      tags: ['production', 'processus'],
    },
    {
      id: 'express.production.006',
      concept: 'express.shutdown',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: '`app.listen(3000)` renvoie un serveur HTTP de Node, utilisable tel quel.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`app.listen` est un raccourci pour `http.createServer(app).listen(...)` : il renvoie l'instance de serveur, avec tout ce qu'elle offre, de `close()` aux événements `connection` et `upgrade`.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { createServer } from 'node:http';\n\n// Équivalent, utile dès qu'il faut partager le serveur\nconst server = createServer(app);\nnew WebSocketServer({ server });\nserver.listen(3000);",
        },
        {
          type: 'paragraph',
          text: "C'est aussi ce qui permet à une suite de tests de monter l'application sans écouter de port du tout : l'outil de test prend `app` et s'occupe du reste.",
        },
      ],
      tags: ['production', 'tests'],
    },
    {
      id: 'express.production.007',
      concept: 'express.response-shapes',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Un client qui appelle `response.json()` sur cette réponse échoue. Pourquoi ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/version', (req, res) => {\n  res.send('1.4.2');\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "`res.send` avec une chaîne pose `Content-Type: text/html`, et `1.4.2` n'est pas du JSON valide",
        },
        { id: 'b', text: 'Une chaîne ne peut pas être envoyée comme corps de réponse' },
        { id: 'c', text: 'Il manque un appel à `res.status(200)` avant `res.send`' },
        { id: 'd', text: "Parce que la réponse n'a pas d'en-tête `Content-Length`" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`res.send` devine le type selon l'argument : HTML pour une chaîne, JSON pour un objet ou un tableau, binaire pour un `Buffer`. Ici le client reçoit du `text/html`, et une chaîne nue qui n'est pas du JSON.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "res.json({ version: '1.4.2' }); // type JSON, et une forme qui peut évoluer",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Renvoyer un objet même pour une valeur unique est un petit investissement : ajouter un champ plus tard ne cassera aucun client, alors que passer d'une chaîne à un objet casse tout le monde.",
        },
      ],
      tags: ['réponses'],
    },
    {
      id: 'express.production.008',
      concept: 'express.response-shapes',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ces deux lignes produisent la même réponse HTTP.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'res.send({ id: 7, name: "Ada" });\nres.json({ id: 7, name: "Ada" });',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Pour un objet ou un tableau, `res.send` délègue à `res.json` : même corps, même `Content-Type: application/json`. La différence n'apparaît que pour les autres types de valeurs.",
        },
        {
          type: 'table',
          headers: ['Argument', '`res.send`', '`res.json`'],
          rows: [
            ['objet, tableau', 'JSON', 'JSON'],
            ['chaîne', 'text/html', 'JSON, chaîne entre guillemets'],
            ['Buffer', 'application/octet-stream', 'rarement voulu'],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Écrire `res.json` quand on envoie du JSON reste préférable : l'intention est explicite et ne dépend pas du type de la variable au moment de l'exécution.",
        },
      ],
      tags: ['réponses'],
    },
  ],
};
