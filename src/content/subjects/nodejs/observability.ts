import type { Chapter } from '../../types';

/** Node.js, contexte asynchrone, traces et journaux. */
export const observability: Chapter = {
  id: 'observability',
  name: 'Contexte, traces et journaux',
  description: 'AsyncLocalStorage, piles perdues, journaux structurés, sondes de santé.',
  questions: [
    {
      id: 'node.observability.001',
      concept: 'node.async-local-storage',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "Comment retrouver l'identifiant de requête dans une fonction appelée cinq niveaux plus bas, sans le passer en paramètre ?",
      choices: [
        { id: 'a', text: 'Avec un `AsyncLocalStorage`, qui suit la chaîne asynchrone' },
        { id: 'b', text: 'Avec une variable de module, réécrite à chaque requête' },
        { id: 'c', text: 'Avec `globalThis`, nettoyé en fin de requête' },
        { id: 'd', text: "Ce n'est pas possible : il faut le passer de proche en proche" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`AsyncLocalStorage` conserve un contexte le long d'une chaîne d'exécution asynchrone : tout ce qui est appelé depuis le `run` y a accès, y compris après plusieurs `await`, et deux requêtes concurrentes ont chacune le sien.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { AsyncLocalStorage } from 'node:async_hooks';\n\nexport const context = new AsyncLocalStorage();\n\napp.use((req, res, next) => {\n  context.run({ requestId: randomUUID() }, next);\n});\n\n// n'importe où plus bas :\nlog.info({ requestId: context.getStore()?.requestId }, 'requête traitée');",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Les variables de module et `globalThis` sont partagés par toutes les requêtes en vol : elles se les écrasent mutuellement. C'est le même piège que l'utilisateur courant rangé dans une variable globale.",
        },
      ],
      tags: ['observabilité'],
    },
    {
      id: 'node.observability.002',
      concept: 'node.async-local-storage',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Le contexte est encore disponible après les deux `await`.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "context.run({ requestId: 'abc' }, async () => {\n  await db.query('SELECT 1');\n  await sleep(100);\n  console.log(context.getStore()?.requestId);\n});",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "C'est tout l'intérêt du mécanisme : le contexte se propage le long des continuations, donc il traverse les `await`, les minuteurs et les callbacks créés dans la portée.",
        },
        {
          type: 'paragraph',
          text: "Il ne traverse en revanche pas une frontière de processus, ni un `worker_thread`, ni une tâche reprise depuis une file de messages : là, l'identifiant doit voyager avec le message.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est le socle sur lequel les bibliothèques de traçage distribuée fonctionnent sans qu'on ait à modifier chaque appel de fonction.",
        },
      ],
      tags: ['observabilité'],
    },
    {
      id: 'node.observability.003',
      concept: 'node.error-stacks',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que perd-on en relançant une erreur de cette façon ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "try {\n  await chargeCard(order);\n} catch (error) {\n  throw new Error('paiement refusé');\n}",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "L'erreur d'origine : code, message et pile disparaissent, il reste une phrase sans diagnostic",
        },
        { id: 'b', text: 'Rien : le message de la nouvelle erreur reprend celui de la précédente' },
        { id: 'c', text: 'La pile est conservée, seul le message change' },
        { id: 'd', text: "Le type de l'erreur d'origine, mais la pile reste accessible" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "La nouvelle erreur naît ici : sa pile commence à cette ligne, et tout ce que disait l'originale est perdu. Dans les journaux, il reste « paiement refusé » sans jamais savoir si c'était un refus de la banque, un délai dépassé ou une clé d'API invalide.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "throw new Error('paiement refusé', { cause: error });\n// la chaîne complète reste lisible, et les outils de journalisation la déroulent",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "`cause` existe depuis Node 16.9. Avant lui, on attachait l'originale à la main sur une propriété, ce qu'on voit encore dans beaucoup de bases de code.",
        },
      ],
      tags: ['erreurs', 'observabilité'],
    },
    {
      id: 'node.observability.004',
      concept: 'node.error-stacks',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Journaliser `error.message` seul suffit à diagnostiquer un incident en production.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Le message dit ce qui s'est passé, jamais où. Sans la pile, un « Cannot read properties of undefined » peut venir de n'importe laquelle des trente fonctions du chemin, et le fichier de journaux ne permet pas de trancher.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "log.error({ err: error }, 'échec de traitement');\n// la plupart des journaliseurs sérialisent message, pile, code et cause",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "`JSON.stringify(error)` donne `{}` : les propriétés d'une `Error` ne sont pas énumérables. C'est pour cela qu'un journal fait à la main affiche si souvent un objet vide à l'endroit le plus intéressant.",
        },
      ],
      tags: ['erreurs', 'observabilité'],
    },
    {
      id: 'node.observability.005',
      concept: 'node.structured-logs',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Pourquoi préférer un journal en JSON à une phrase lisible en production ?',
      choices: [
        {
          id: 'a',
          text: "Parce qu'il se filtre et s'agrège par champ, sans expression régulière fragile",
        },
        { id: 'b', text: 'Parce que le JSON occupe moins de place sur le disque' },
        { id: 'c', text: 'Parce que `console.log` ne gère pas les accents' },
        { id: 'd', text: "Parce qu'une ligne de texte est tronquée au-delà de 1 024 caractères" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Un journal structuré porte des champs : identifiant de requête, utilisateur, durée, code de statut. Chercher « toutes les requêtes de plus de deux secondes sur ce point de terminaison » devient une requête, là où du texte libre demande une expression régulière qui cassera au prochain changement de formulation.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "log.info({ requestId, route: '/orders', status: 201, ms: 42 }, 'requête traitée');",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'En développement, on reste en lecture humaine : les journaliseurs proposent tous un affichage coloré pour le poste de travail et du JSON en production, à partir des mêmes appels.',
        },
      ],
      tags: ['observabilité'],
    },
    {
      id: 'node.observability.006',
      concept: 'node.structured-logs',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Écrire dans les journaux ne coûte rien et ne peut pas ralentir une requête.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`console.log` sérialise, et l'écriture est **synchrone** quand la sortie est un fichier ou un terminal : des journaux verbeux dans une boucle chaude bloquent la boucle d'événements comme n'importe quel calcul.",
        },
        {
          type: 'paragraph',
          text: "C'est l'une des raisons d'être des journaliseurs dédiés : ils écrivent de façon asynchrone, avec un tampon, et savent ne pas sérialiser un objet qui ne sera pas affiché au niveau courant.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Journaliser l'intégralité d'un corps de requête à chaque appel coûte deux fois : en temps de sérialisation, et en données personnelles qui se retrouvent où elles ne devraient pas.",
        },
      ],
      tags: ['observabilité', 'performance'],
    },
    {
      id: 'node.observability.007',
      concept: 'node.health-checks',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Que devrait vérifier une sonde de disponibilité, celle qui décide si le trafic peut arriver ?',
      choices: [
        {
          id: 'a',
          text: 'Les dépendances sans lesquelles le service ne peut rien faire, la base par exemple',
        },
        { id: 'b', text: 'Rien : renvoyer 200 suffit, puisque le processus répond' },
        { id: 'c', text: 'Toutes les dépendances, y compris les services tiers optionnels' },
        { id: 'd', text: "L'usage mémoire et processeur de la machine" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'La sonde répond à une question précise : « puis-je traiter une requête maintenant ? ». Elle doit donc couvrir ce qui est indispensable, et rien de plus.',
        },
        {
          type: 'paragraph',
          text: "Inclure un service tiers optionnel rend le service indisponible pour une panne qu'il saurait contourner. À l'inverse, un 200 inconditionnel laisse arriver le trafic alors que la base est injoignable, et chaque requête finit en erreur.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Deux sondes valent mieux qu'une : la sonde de vitalité dit si le processus est vivant et doit être redémarré, la sonde de disponibilité dit s'il peut recevoir du trafic. Les confondre produit des redémarrages en boucle quand la base est lente.",
        },
      ],
      tags: ['observabilité', 'production'],
    },
    {
      id: 'node.observability.008',
      concept: 'node.health-checks',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Cette sonde permet de conclure que le service est en état de traiter des requêtes.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/health', (req, res) => res.json({ status: 'ok' }));",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Elle prouve une seule chose : le processus répond encore et la boucle d'événements n'est pas bloquée. C'est déjà utile comme sonde de vitalité, mais la base peut être tombée, le disque plein, et la réponse resterait « ok ».",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/ready', async (req, res) => {\n  try {\n    await db.query('SELECT 1');\n    res.json({ status: 'ready' });\n  } catch {\n    res.status(503).json({ status: 'degraded' });\n  }\n});",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: 'Attention au coût : une sonde interrogée toutes les cinq secondes par trois instances fait beaucoup de requêtes inutiles. Un résultat mis en cache quelques secondes suffit.',
        },
      ],
      tags: ['observabilité', 'production'],
    },
  ],
};
