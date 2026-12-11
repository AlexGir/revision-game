import type { Chapter } from '../../types';

/** Express, erreurs : gestionnaire dédié, erreurs asynchrones, double réponse. */
export const errors: Chapter = {
  id: 'errors',
  name: 'Erreurs',
  description: 'Gestionnaire à quatre arguments, erreurs async, en-têtes déjà envoyés, statuts.',
  questions: [
    {
      id: 'express.errors.001',
      concept: 'express.error-middleware',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Pourquoi ce gestionnaire ne reçoit-il jamais les erreurs ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.use('/api', apiRouter);\n\napp.use((error, req, res) => {\n  res.status(500).json({ error: 'internal' });\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Un gestionnaire d'erreurs doit déclarer quatre paramètres : `(error, req, res, next)`",
        },
        { id: 'b', text: "Il doit être déclaré avant les routes qu'il protège" },
        { id: 'c', text: "Il faut l'enregistrer avec `app.onError` et non `app.use`" },
        { id: 'd', text: 'Il manque un appel à `next(error)` pour amorcer la chaîne' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Express distingue les deux sortes de middlewares par « le nombre de paramètres déclarés », et rien d'autre. À trois paramètres, celui-ci est enregistré comme un middleware ordinaire : il reçoit les requêtes qui n'ont trouvé aucune route, et répond 500 à tout le monde pendant que les vraies erreurs passent à côté.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "app.use((error, req, res, next) => {\n  req.log?.error({ error });\n  res.status(error.status ?? 500).json({ error: error.code ?? 'internal' });\n});",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Le quatrième paramètre doit être écrit même s'il n'est pas utilisé. Un outil de lint configuré pour signaler les paramètres inutilisés pousse à le supprimer, ce qui casse silencieusement le gestionnaire.",
        },
      ],
      tags: ['erreurs'],
    },
    {
      id: 'express.errors.002',
      concept: 'express.error-middleware',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt:
        'Placé en tout dernier, ce middleware attrapera les erreurs des routes déclarées avant lui.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.use((req, res, next) => {\n  res.status(500).json({ error: 'internal' });\n});",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "La position ne suffit pas : c'est la signature qui compte. À trois paramètres, ce middleware est un gestionnaire de requêtes ordinaire. Il servira de repli pour les URL inconnues, en répondant 500 là où un 404 serait juste, et ne verra aucune erreur.",
        },
        {
          type: 'paragraph',
          text: 'Les deux rôles sont donc distincts et cumulables : un middleware à trois paramètres pour le 404, puis un gestionnaire à quatre paramètres pour les erreurs, dans cet ordre.',
        },
      ],
      tags: ['erreurs'],
    },
    {
      id: 'express.errors.003',
      concept: 'express.async-errors',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Sur Express 4, que reçoit le client si `findUser` rejette ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/users/:id', async (req, res) => {\n  const user = await findUser(req.params.id);\n  res.json(user);\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Rien : la requête reste en suspens, et le rejet remonte comme rejet non géré',
        },
        { id: 'b', text: "Un 500 : Express 4 transmet les rejets au gestionnaire d'erreurs" },
        { id: 'c', text: 'Un 404 produit par le routeur' },
        { id: 'd', text: "Un 500 avec la pile d'appels dans le corps de la réponse" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Express 4 ignore la valeur de retour des gestionnaires : la promesse rejetée n'est transmise à personne. La requête n'obtient jamais de réponse, et Node signale un rejet non géré, ce qui arrête le processus par défaut.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const wrap = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);\n\napp.get('/users/:id', wrap(async (req, res) => {\n  res.json(await findUser(req.params.id));\n}));",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Un enrobage de trois lignes, ou le paquet `express-async-errors`, ou la montée en Express 5 : trois réponses au même problème. Ce qu'il ne faut pas faire, c'est compter sur le `try/catch` de chaque gestionnaire, parce qu'il suffit d'un oubli.",
        },
      ],
      tags: ['erreurs', 'async-await'],
    },
    {
      id: 'express.errors.004',
      concept: 'express.async-errors',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "Sur Express 5, un gestionnaire `async` qui lève une exception atteint le gestionnaire d'erreurs sans enrobage.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "C'est l'un des apports d'Express 5 : les promesses rejetées renvoyées par un gestionnaire sont transmises à `next(error)` automatiquement. L'enrobage et le paquet `express-async-errors` deviennent inutiles.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "// Express 5 : ceci suffit\napp.get('/users/:id', async (req, res) => {\n  res.json(await findUser(req.params.id)); // un rejet part vers le gestionnaire d'erreurs\n});",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Vérifier la version avant de s'en remettre à ce comportement : beaucoup de projets en production sont encore sur Express 4, où le même code laisse la requête sans réponse. Le code est identique, le comportement ne l'est pas.",
        },
      ],
      tags: ['erreurs', 'async-await'],
    },
    {
      id: 'express.errors.005',
      concept: 'express.headers-sent',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "D'où vient l'erreur `ERR_HTTP_HEADERS_SENT` dans ce code ?",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/report', async (req, res, next) => {\n  try {\n    const data = await buildReport();\n    res.json(data);\n  } catch (error) {\n    next(error);\n  }\n  res.set('X-Generated', new Date().toISOString());\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Les en-têtes sont modifiés après l'envoi de la réponse : `res.json` a déjà tout expédié",
        },
        { id: 'b', text: 'Un en-tête personnalisé doit commencer par `X-Custom-`' },
        { id: 'c', text: '`next(error)` ne peut pas être appelé dans un bloc `catch`' },
        { id: 'd', text: '`res.set` doit être appelé avant `app.listen`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une réponse HTTP part en une fois : d'abord le statut et les en-têtes, puis le corps. Une fois `res.json` appelé, tout est écrit et plus rien ne peut être modifié. La ligne suivante, hors du `try`, s'exécute dans tous les cas.",
        },
        {
          type: 'paragraph',
          text: "Même cause pour le classique « réponse envoyée deux fois » : un `next(error)` suivi d'une réponse, ou un callback qui répond alors que le chemin principal a déjà répondu.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "`res.headersSent` permet de tester avant d'agir. C'est exactement ce que fait un gestionnaire d'erreurs bien écrit : si les en-têtes sont partis, il se contente de journaliser et délègue à Express, qui fermera la connexion.",
        },
      ],
      tags: ['erreurs', 'réponses'],
    },
    {
      id: 'express.errors.006',
      concept: 'express.headers-sent',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ce code peut envoyer deux réponses pour une seule requête.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/download', (req, res) => {\n  const timer = setTimeout(() => res.status(504).end(), 2000);\n\n  fetchFile().then((file) => {\n    res.type('application/pdf').send(file);\n  });\n});",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Si `fetchFile` met plus de deux secondes, le minuteur répond 504, puis la promesse se résout et tente de répondre à nouveau : la seconde réponse échoue sur `ERR_HTTP_HEADERS_SENT`, et le minuteur n'est jamais annulé.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const timer = setTimeout(() => res.status(504).end(), 2000);\nconst file = await fetchFile();\nclearTimeout(timer);\nif (!res.headersSent) res.type('application/pdf').send(file);",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Un délai d'expiration qui ne coupe pas le travail sous-jacent ne protège qu'à moitié : la requête continue de consommer des ressources après la réponse. Pour vraiment l'interrompre, il faut un `AbortController` transmis jusqu'à l'appel réseau.",
        },
      ],
      tags: ['erreurs', 'réponses'],
    },
    {
      id: 'express.errors.007',
      concept: 'express.status',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Quelle forme envoie un 404 avec un corps JSON exploitable par un client ?',
      choices: [
        { id: 'a', text: "`res.status(404).json({ error: 'not_found' })`" },
        { id: 'b', text: '`res.send(404)`' },
        { id: 'c', text: '`res.sendStatus({ status: 404 })`' },
        { id: 'd', text: "`res.json({ error: 'not_found' }).status(404)`" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`res.status()` arme le code et renvoie `res`, ce qui permet de chaîner l'envoi. L'ordre compte : une fois `res.json()` appelé, la réponse est partie et changer le statut n'a plus d'effet, en plus de lever une erreur.",
        },
        {
          type: 'table',
          headers: ['Forme', 'Effet'],
          rows: [
            ['`res.status(404).json(...)`', 'statut 404, corps JSON'],
            ['`res.sendStatus(404)`', 'statut 404, corps texte « Not Found »'],
            ['`res.send(404)`', 'retiré : envoyait un corps `404` avec un statut 200'],
          ],
        },
      ],
      tags: ['réponses'],
    },
    {
      id: 'express.errors.008',
      concept: 'express.status',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Le client recevra bien `{ "deleted": true }` dans le corps de la réponse.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.delete('/articles/:id', async (req, res) => {\n  await remove(req.params.id);\n  res.status(204).json({ deleted: true });\n});",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Le statut 204 signifie « pas de contenu » : Express retire le corps et les en-têtes de longueur, conformément à la norme HTTP. Le client reçoit une réponse vide, et son `response.json()` échoue sur une fin de fichier inattendue.',
        },
        {
          type: 'paragraph',
          text: 'Il faut choisir : soit 204 sans corps, soit 200 avec le corps.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'res.status(204).end();              // rien à dire\nres.status(200).json({ deleted: true }); // quelque chose à dire',
        },
      ],
      tags: ['réponses'],
    },
  ],
};
