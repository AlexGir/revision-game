import type { Chapter } from '../../types';

/** Express, routage : ordre des routes, paramètres, montage, 404. */
export const routing: Chapter = {
  id: 'routing',
  name: 'Routage',
  description: 'Ordre de déclaration, paramètres, préfixes de montage, route de repli.',
  questions: [
    {
      id: 'express.routing.001',
      concept: 'express.route-order',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Que renvoie une requête `GET /users/me` ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/users/:id', (req, res) => {\n  res.json({ id: req.params.id });\n});\n\napp.get('/users/me', (req, res) => {\n  res.json(req.user);\n});",
        },
      ],
      choices: [
        { id: 'a', text: '`{ "id": "me" }` : la première route déclarée gagne' },
        { id: 'b', text: "L'utilisateur courant : Express choisit la route la plus spécifique" },
        { id: 'c', text: 'Une erreur 500 : deux routes se chevauchent' },
        { id: 'd', text: 'Un 404 : `me` ne correspond pas au format attendu pour un identifiant' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Express parcourt la pile dans l'ordre de déclaration et s'arrête à la première correspondance. `/users/:id` accepte n'importe quel segment, `me` compris : la seconde route n'est jamais atteinte.",
        },
        {
          type: 'paragraph',
          text: "Il n'y a pas de notion de spécificité comme en CSS ou dans certains routeurs. La règle est simple et il faut la connaître : **du plus précis au plus général**.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/users/me', …);   // d'abord les chemins littéraux\napp.get('/users/:id', …);  // ensuite les paramètres",
        },
      ],
      tags: ['routage'],
    },
    {
      id: 'express.routing.002',
      concept: 'express.route-order',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Avec ce montage, l'API répond correctement sur `/api/health`.",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.use(express.static('public'));\napp.use((req, res) => res.status(404).send('Page introuvable'));\n\napp.use('/api', apiRouter);",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Le middleware de repli est déclaré avant le routeur d'API : toute requête qui n'est pas un fichier statique y tombe et reçoit un 404, sans jamais atteindre `/api`.",
        },
        {
          type: 'paragraph',
          text: "Même règle que pour les routes : la pile est parcourue dans l'ordre, et un middleware qui répond sans appeler `next()` termine le parcours. Le repli se déclare donc toujours en dernier.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Le symptôme trompe : le serveur démarre, les fichiers statiques sortent, et seule l'API renvoie des 404. On cherche l'erreur dans le routeur, elle est trois lignes plus haut.",
        },
      ],
      tags: ['routage'],
    },
    {
      id: 'express.routing.003',
      concept: 'express.params-query',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Pour `GET /articles/42`, que vaut la comparaison ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/articles/:id', (req, res) => {\n  console.log(req.params.id === 42);\n});",
        },
      ],
      choices: [
        { id: 'a', text: '`false` : un paramètre de route est toujours une chaîne' },
        { id: 'b', text: '`true` : Express convertit les segments numériques' },
        { id: 'c', text: "`false`, mais seulement parce qu'il faudrait écrire `==`" },
        { id: 'd', text: 'Une erreur : `req.params.id` est `undefined`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Tout ce qui vient de l'URL est du texte : `req.params.id` vaut la chaîne `'42'`. Aucune conversion n'est faite, et aucune ne serait souhaitable, un identifiant pouvant être un UUID ou un slug.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const id = Number(req.params.id);\nif (!Number.isInteger(id)) return res.status(400).json({ error: 'id invalide' });",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: 'Passé tel quel à une requête SQL ou à un ORM typé, ce texte donne selon les cas une erreur de type, un résultat vide, ou pire : une comparaison implicite qui renvoie la mauvaise ligne.',
        },
      ],
      tags: ['routage', 'validation'],
    },
    {
      id: 'express.routing.004',
      concept: 'express.params-query',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Pour `GET /search?tag=node&tag=express`, `req.query.tag` est une chaîne contenant les deux valeurs.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Une clé répétée donne un **tableau** : `req.query.tag` vaut `['node', 'express']`. Avec une seule occurrence, c'est une chaîne. Le type dépend donc de ce que le client envoie.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "// ?tag=node            → 'node'\n// ?tag=node&tag=express → ['node', 'express']\nconst tags = [req.query.tag ?? []].flat();",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "C'est une source classique de panne : `req.query.tag.toLowerCase()` fonctionne en développement et lève `TypeError: tag.toLowerCase is not a function` le jour où quelqu'un répète le paramètre. Valider la forme attendue, avec Zod par exemple, règle la question une fois pour toutes.",
        },
      ],
      tags: ['routage', 'validation'],
    },
    {
      id: 'express.routing.005',
      concept: 'express.mount-path',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quelle URL atteint ce point de terminaison ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          filename: 'users.router.js',
          code: "const router = express.Router();\nrouter.get('/:id/orders', handler);\nexport default router;",
        },
        {
          type: 'code',
          language: 'javascript',
          filename: 'app.js',
          code: "app.use('/api/users', usersRouter);",
        },
      ],
      choices: [
        { id: 'a', text: '`/api/users/42/orders`' },
        { id: 'b', text: '`/api/users/:id/orders` littéralement' },
        { id: 'c', text: "`/42/orders`, le préfixe ne s'applique qu'aux middlewares" },
        { id: 'd', text: '`/api/users/orders/42`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le chemin de montage et le chemin de la route se concatènent. À l'intérieur du routeur, les chemins sont relatifs au point de montage, ce qui permet de déplacer tout un routeur en changeant une seule ligne.",
        },
        {
          type: 'paragraph',
          text: "Conséquence pratique : dans le routeur, `req.url` ne contient que la partie relative, tandis que `req.originalUrl` garde l'URL complète. C_est `originalUrl` qu'il faut journaliser.",
        },
      ],
      tags: ['routage', 'routeurs'],
    },
    {
      id: 'express.routing.006',
      concept: 'express.mount-path',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Ce middleware est exécuté pour la requête `GET /admin/users/42`.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.use('/admin', requireAdmin);",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`app.use` associe un **préfixe**, pas un chemin exact : tout ce qui commence par `/admin` passe par ce middleware, y compris les sous-chemins. `app.get` sur le même chemin, lui, ne répondrait qu'à `/admin` exactement.",
        },
        {
          type: 'table',
          headers: ['Déclaration', 'Correspond à'],
          rows: [
            ['`app.use("/admin", …)`', '`/admin`, `/admin/users`, `/admin/users/42`'],
            ['`app.get("/admin", …)`', '`/admin` uniquement'],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est ce qui rend `app.use` adapté à l'authentification d'une section entière : un seul point de passage, impossible à oublier sur une nouvelle route du même préfixe.",
        },
      ],
      tags: ['routage', 'middlewares'],
    },
    {
      id: 'express.routing.007',
      concept: 'express.not-found',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Comment répondre proprement 404 sur une URL inconnue ?',
      choices: [
        {
          id: 'a',
          text: 'Un middleware sans chemin, déclaré après toutes les routes, qui répond 404',
        },
        { id: 'b', text: "Un `app.get('*')` déclaré en premier" },
        { id: 'c', text: "En écoutant l'événement `notFound` de l'application" },
        { id: 'd', text: 'Rien à faire : Express ne répond jamais sur une URL inconnue' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Une requête qui traverse toute la pile sans trouver preneur arrive au dernier middleware. Y placer la réponse 404 est le point de passage obligé, quelles que soient les routes déclarées avant.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "app.use('/api', apiRouter);\n\napp.use((req, res) => {\n  res.status(404).json({ error: 'not_found', path: req.originalUrl });\n});\n\napp.use(errorHandler); // le gestionnaire d'erreurs reste le tout dernier",
        },
        {
          type: 'paragraph',
          text: 'Sans ce middleware, Express répond quand même, avec sa page 404 par défaut en HTML : lisible par un humain, inutilisable par un client qui attend du JSON.',
        },
      ],
      tags: ['routage', 'erreurs'],
    },
    {
      id: 'express.routing.008',
      concept: 'express.not-found',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ce code répond 404 pour toutes les requêtes, y compris `/health`.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.use((req, res, next) => {\n  res.status(404);\n  next();\n});\n\napp.get('/health', (req, res) => res.json({ status: 'ok' }));",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`res.status()` ne fait que mémoriser le code : tant que rien n'est envoyé, la requête continue son chemin. `/health` atteint donc sa route et reçoit son JSON.",
        },
        {
          type: 'paragraph',
          text: "Mais le code mémorisé, lui, reste : la réponse part avec un **statut 404 et un corps valide**, combinaison qui déroute n'importe quel client. C_est une panne plus sournoise qu'un vrai 404.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Retenir la distinction : `res.status()` arme le code, `res.json()`, `res.send()` et `res.end()` envoient. Seul l'envoi termine la requête.",
        },
      ],
      tags: ['routage', 'réponses'],
    },
  ],
};
