import type { Chapter } from '../../types';

/** Express, middlewares : signature, ordre, analyse du corps, données de requête. */
export const middlewares: Chapter = {
  id: 'middlewares',
  name: 'Middlewares',
  description: "Chaîne d'exécution, next(), analyse du corps, données attachées à la requête.",
  questions: [
    {
      id: 'express.middlewares.001',
      concept: 'express.next',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Que se passe-t-il pour une requête qui traverse ce middleware ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.use((req, res, next) => {\n  console.log(`${req.method} ${req.originalUrl}`);\n});\n\napp.get('/health', (req, res) => res.json({ status: 'ok' }));",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Elle reste en suspens : le client attend jusqu'à son propre délai d'expiration",
        },
        { id: 'b', text: 'Elle continue : Express appelle `next()` tout seul si rien ne répond' },
        { id: 'c', text: 'Elle reçoit un 500 immédiatement' },
        { id: 'd', text: 'Elle reçoit un 404' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un middleware a trois issues possibles : répondre, appeler `next()`, ou appeler `next(error)`. Celui-ci n'en prend aucune : la requête s'arrête là, sans réponse et sans erreur. Le serveur, lui, va parfaitement bien.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'app.use((req, res, next) => {\n  console.log(`${req.method} ${req.originalUrl}`);\n  next(); // la ligne qui manquait\n});',
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: 'Le diagnostic est déroutant : aucune erreur dans les journaux, le processus répond aux autres requêtes, et seul le client voit une attente interminable. Le réflexe utile est de chercher un `next()` oublié avant de soupçonner le réseau.',
        },
      ],
      tags: ['middlewares'],
    },
    {
      id: 'express.middlewares.002',
      concept: 'express.next',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ce middleware laisse passer les requêtes authentifiées et bloque les autres.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.use((req, res, next) => {\n  if (!req.headers.authorization) {\n    res.status(401).json({ error: 'unauthorized' });\n  }\n  next();\n});",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`next()` est appelé dans tous les cas, y compris après la réponse 401. La requête non authentifiée reçoit bien son 401, puis **continue** vers la route protégée, qui s'exécute et tente de répondre à son tour.",
        },
        {
          type: 'paragraph',
          text: 'Deux conséquences : le traitement protégé a lieu malgré le refus, et la seconde réponse déclenche `ERR_HTTP_HEADERS_SENT` dans les journaux.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "if (!req.headers.authorization) {\n  return res.status(401).json({ error: 'unauthorized' }); // le `return` fait tout\n}\nnext();",
        },
      ],
      tags: ['middlewares', 'sécurité'],
    },
    {
      id: 'express.middlewares.003',
      concept: 'express.middleware-order',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Pourquoi le journal ne contient-il aucune trace des requêtes sur `/orders` ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.use('/orders', ordersRouter);\napp.use(requestLogger);\n\napp.listen(3000);",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Le routeur répond avant que le journaliseur ne soit atteint : il est déclaré trop tard',
        },
        { id: 'b', text: 'Un middleware déclaré sans chemin ne voit jamais les routeurs montés' },
        { id: 'c', text: "`requestLogger` doit être passé en second argument d'`app.listen`" },
        { id: 'd', text: "Les routeurs ont leur propre pile, isolée de celle de l'application" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "La pile est parcourue dans l'ordre de déclaration. Une requête sur `/orders` entre dans le routeur, y trouve sa route, répond, et le parcours s'arrête : le journaliseur déclaré après ne sera atteint que par les requêtes qui ne correspondent à rien.",
        },
        {
          type: 'paragraph',
          text: "D'où l'ordre habituel d'un fichier `app.js` : sécurité et journalisation, puis analyse du corps, puis les routes, puis le 404, puis le gestionnaire d'erreurs.",
        },
      ],
      tags: ['middlewares'],
    },
    {
      id: 'express.middlewares.004',
      concept: 'express.middleware-order',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Avec ce code, la route `/profile` est bien protégée par `requireAuth`.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/profile', (req, res) => res.json(req.user));\n\napp.use(requireAuth);",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'La route est déclarée avant le middleware : elle répond sans jamais passer par `requireAuth`. Le point de terminaison est public, et rien ne le signale, pas même un avertissement au démarrage.',
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "C'est la même mécanique que pour le journaliseur manquant, avec des conséquences autrement plus sérieuses. Monter la protection sur un préfixe (`app.use('/api', requireAuth, apiRouter)`) plutôt que de compter sur l'ordre global rend l'oubli beaucoup plus difficile.",
        },
      ],
      tags: ['middlewares', 'sécurité'],
    },
    {
      id: 'express.middlewares.005',
      concept: 'express.body-parsing',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Le client envoie du JSON, et pourtant `req.body` vaut `undefined`. Pourquoi ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const app = express();\n\napp.post('/users', (req, res) => {\n  console.log(req.body); // undefined\n  res.status(201).end();\n});",
        },
      ],
      choices: [
        { id: 'a', text: "`express.json()` n'est pas monté : rien ne lit le corps de la requête" },
        { id: 'b', text: 'Le client doit envoyer le corps en `multipart/form-data`' },
        { id: 'c', text: '`req.body` ne contient que les champs validés' },
        { id: 'd', text: 'Il faut attendre `req.on("end")` avant de lire `req.body`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Express ne lit pas le corps tout seul : c'est le rôle d'un middleware. Sans `express.json()`, le flux de la requête reste intact et `req.body` n'existe pas.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "app.use(express.json({ limit: '100kb' }));          // JSON\napp.use(express.urlencoded({ extended: true }));    // formulaires HTML",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Poser une `limit` dès le départ : par défaut, le corps accepté monte à 100 ko, et un point de terminaison qui accepte des charges illimitées est une porte ouverte à la saturation mémoire.',
        },
      ],
      tags: ['middlewares', 'corps'],
    },
    {
      id: 'express.middlewares.006',
      concept: 'express.body-parsing',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "Avec `app.use(express.json())`, une requête dont l'en-tête `Content-Type` est `text/plain` aura quand même son corps JSON analysé.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: '`express.json()` ne traite que les requêtes dont le type correspond, `application/json` par défaut. Pour les autres, il appelle `next()` sans rien faire, et `req.body` reste un objet vide.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "// Pour accepter un type particulier, il faut le dire :\napp.use(express.json({ type: ['application/json', 'application/csp-report'] }));",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Côté client, un `fetch` qui oublie l'en-tête `Content-Type` produit exactement ce symptôme : le serveur reçoit bien des octets, et voit un corps vide. On cherche longtemps côté serveur une erreur qui est dans la requête.",
        },
      ],
      tags: ['middlewares', 'corps'],
    },
    {
      id: 'express.middlewares.007',
      concept: 'express.locals',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Où placer un utilisateur authentifié pour que les routes suivantes le trouvent ?',
      choices: [
        { id: 'a', text: 'Sur la requête, par exemple `req.user`, ou dans `res.locals`' },
        { id: 'b', text: 'Dans une variable de module partagée par tout le fichier' },
        { id: 'c', text: 'Dans `app.locals`, qui est prévu pour cela' },
        { id: 'd', text: 'Dans une variable globale, réinitialisée à chaque requête' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`req` et `res` vivent le temps d'une requête et sont propres à elle : y attacher des données est la façon normale de les transmettre à la suite de la chaîne. `res.locals` vise la même chose, avec en plus un accès automatique depuis les gabarits de vue.",
        },
        {
          type: 'paragraph',
          text: "`app.locals` est partagé par **toute** l'application : il convient à une configuration ou au nom du site, jamais à quelque chose qui dépend de la requête.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Une variable de module ou globale pour « l'utilisateur courant » est un bug de sécurité en attente : deux requêtes concurrentes se la partagent, et l'une peut lire les données de l'autre. Node traite plusieurs requêtes en parallèle, même sur un seul fil.",
        },
      ],
      tags: ['middlewares', 'sécurité'],
    },
    {
      id: 'express.middlewares.008',
      concept: 'express.locals',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Ce code expose les données du mauvais utilisateur dès que deux requêtes se croisent.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "let currentUser = null;\n\napp.use(async (req, res, next) => {\n  currentUser = await findUser(req.headers.authorization);\n  next();\n});\n\napp.get('/me', (req, res) => res.json(currentUser));",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`currentUser` est une variable de module, partagée par tout le processus. Entre le `await` du middleware et la réponse de la route, une autre requête peut parfaitement l'écraser : le premier client reçoit alors le profil du second.",
        },
        {
          type: 'paragraph',
          text: "Le monothread ne protège de rien ici : il garantit qu'un seul bloc de code synchrone s'exécute à la fois, pas qu'une requête se déroule sans interruption. Chaque `await` est un point où une autre requête peut avancer.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: 'Le bug ne se voit jamais en développement, où les requêtes arrivent une par une. Il apparaît en production, sous charge, et ressemble à tout sauf à un problème de code.',
        },
      ],
      tags: ['middlewares', 'sécurité'],
    },
  ],
};
