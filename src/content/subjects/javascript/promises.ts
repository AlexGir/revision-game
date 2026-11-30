import type { Chapter } from '../../types';

/** JavaScript, asynchrone : promesses, boucle d'événements, combinateurs. */
export const promises: Chapter = {
  id: 'promises',
  name: 'Promesses et asynchrone',
  description: "Combinateurs, ordre d'exécution, et les erreurs qui passent sous le radar.",
  questions: [
    {
      id: 'js.promises.001',
      concept: 'js.promise-combinators',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Que fait `Promise.allSettled` que `Promise.all` ne fait pas ?',
      choices: [
        {
          id: 'a',
          text: 'Il attend la fin de toutes les promesses, même si certaines échouent, et renvoie leur statut',
        },
        { id: 'b', text: 'Il exécute les promesses les unes après les autres' },
        { id: 'c', text: 'Il renvoie la première promesse résolue' },
        { id: 'd', text: 'Il réessaie automatiquement les promesses rejetées' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: '`Promise.all` rejette dès la première erreur et abandonne les résultats des autres promesses, qui continuent pourtant de tourner. `Promise.allSettled` attend tout le monde et renvoie un tableau de descripteurs.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const results = await Promise.allSettled([fetchA(), fetchB()]);\n// [{ status: 'fulfilled', value: … }, { status: 'rejected', reason: … }]\nconst ok = results.filter((r) => r.status === 'fulfilled');",
        },
        {
          type: 'table',
          headers: ['Combinateur', 'Se résout quand', 'Rejette quand'],
          rows: [
            ['Promise.all', 'toutes réussissent', 'la première échoue'],
            ['Promise.allSettled', 'toutes sont terminées', 'jamais'],
            ['Promise.race', 'la première se termine', 'la première se termine par un échec'],
            ['Promise.any', 'la première réussit', 'toutes échouent (AggregateError)'],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          text: '`all` convient quand tout est indispensable (une page qui a besoin de ses trois appels), `allSettled` quand un échec partiel est acceptable (un tableau de bord où une tuile peut manquer).',
        },
      ],
      tags: ['promesses'],
    },
    {
      id: 'js.promises.002',
      concept: 'js.async-sequencing',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Un `await` placé dans une boucle `for` lance les opérations en parallèle.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Chaque `await` suspend la boucle jusqu'à la fin de l'opération : les appels se font les uns après les autres. Pour dix requêtes de 200 ms, cela fait deux secondes au lieu de deux cents millisecondes.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: '// séquentiel : total = somme des durées\nfor (const id of ids) {\n  results.push(await fetchUser(id));\n}\n\n// parallèle : total = durée de la plus lente\nconst results = await Promise.all(ids.map((id) => fetchUser(id)));',
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Le séquentiel n'est pas toujours un bug : il est voulu quand chaque étape dépend de la précédente, ou pour ne pas saturer une API qui limite le débit.",
        },
      ],
      tags: ['async-await'],
    },
    {
      id: 'js.promises.003',
      concept: 'js.microtasks',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Dans quel ordre ce code affiche-t-il ses messages ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "console.log('1');\nsetTimeout(() => console.log('2'), 0);\nPromise.resolve().then(() => console.log('3'));\nconsole.log('4');",
        },
      ],
      choices: [
        { id: 'a', text: '1, 4, 3, 2' },
        { id: 'b', text: '1, 4, 2, 3' },
        { id: 'c', text: '1, 2, 3, 4' },
        { id: 'd', text: '1, 3, 4, 2' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le code synchrone passe d'abord : `1` puis `4`. Ensuite la pile se vide, et le moteur traite la file des « microtâches » (les callbacks de promesses) avant celle des « macrotâches » (`setTimeout`). Donc `3`, puis `2`.",
        },
        {
          type: 'list',
          ordered: true,
          items: [
            "Exécution synchrone jusqu'au bout de la pile",
            'Toutes les microtâches en attente, y compris celles créées par les microtâches',
            'Une macrotâche, puis on recommence',
          ],
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "`setTimeout(fn, 0)` ne veut pas dire « tout de suite » : il veut dire « au prochain tour de boucle, au plus tôt ». Une microtâche qui en crée d'autres sans fin peut même l'empêcher de tourner.",
        },
      ],
      tags: ['boucle-événements'],
    },
    {
      id: 'js.promises.004',
      concept: 'js.promise-combinators',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt:
        "`Promise.all` renvoie les résultats dans l'ordre des promesses passées, pas dans leur ordre de résolution.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "L'ordre du tableau renvoyé correspond toujours à celui du tableau d'entrée, quelle que soit la promesse qui se termine la première. C'est ce qui permet de déstructurer le résultat en confiance.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'const [user, orders] = await Promise.all([fetchUser(id), fetchOrders(id)]);\n// `user` vient toujours du premier appel, même si `fetchOrders` répond avant',
        },
      ],
      tags: ['promesses'],
    },
    {
      id: 'js.promises.005',
      concept: 'js.promise-errors',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Un `.catch()` placé après un `.then()` intercepte les erreurs lancées dans ce `.then()`.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Une chaîne de promesses propage les rejets vers l'aval : un `throw` dans un `.then` produit une promesse rejetée, que le `.catch` suivant attrape. En revanche, un `.catch` placé « avant » ne verra rien.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "fetchUser()\n  .catch(handle)                  // ne voit pas l'erreur ci-dessous\n  .then(() => { throw new Error('boum'); })\n  .catch(handle);                 // celui-ci l'attrape",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Le piège symétrique : une erreur levée dans le callback d'un `.catch` n'est plus attrapée par personne, sauf si un autre `.catch` suit.",
        },
      ],
      tags: ['promesses', 'erreurs'],
    },
    {
      id: 'js.promises.006',
      concept: 'js.async-return',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Que renvoie une fonction `async` qui fait `return 42` ?',
      choices: [
        { id: 'a', text: 'Une promesse résolue avec la valeur `42`' },
        { id: 'b', text: 'Le nombre `42`' },
        { id: 'c', text: 'Une promesse en attente, résolue au prochain tour de boucle' },
        { id: 'd', text: '`undefined`, car il manque un `await`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Une fonction `async` renvoie toujours une promesse. Un `return` de valeur simple la résout avec cette valeur, un `throw` la rejette avec cette erreur.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'async function answer() {\n  return 42;\n}\nanswer();          // Promise { 42 }\nawait answer();    // 42',
        },
        {
          type: 'paragraph',
          text: "Si le `return` porte déjà une promesse, elle n'est pas emballée deux fois : la promesse externe adopte son état.",
        },
      ],
      tags: ['async-await'],
    },
    {
      id: 'js.promises.007',
      concept: 'js.microtasks',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Le callback d'un `.then()` sur une promesse déjà résolue est exécuté immédiatement.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Même sur une promesse déjà résolue, le callback est placé dans la file des microtâches et ne tourne qu'après la fin du code synchrone en cours. La norme le garantit, précisément pour que l'ordre d'exécution ne dépende pas de l'état de la promesse.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const done = Promise.resolve('ok');\ndone.then((v) => console.log(v)); // affiché en second\nconsole.log('synchrone');          // affiché en premier",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Cette garantie est ce qui rend le code asynchrone prévisible : un cache qui répond parfois instantanément et parfois après un appel réseau se comportera de la même façon dans les deux cas.',
        },
      ],
      tags: ['promesses', 'boucle-événements'],
    },
    {
      id: 'js.promises.008',
      concept: 'js.cancellation',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Comment poser un délai maximum sur une promesse sans la bloquer ?',
      choices: [
        { id: 'a', text: 'En la mettant en course avec une promesse qui rejette après le délai' },
        { id: 'b', text: 'En passant un deuxième argument `timeout` à `await`' },
        { id: 'c', text: 'Avec `Promise.all` et un `setTimeout`' },
        { id: 'd', text: "Ce n'est pas possible : une promesse ne peut pas être interrompue" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: '`Promise.race` se règle sur la première promesse terminée : il suffit de la faire courir contre un minuteur qui rejette.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "function withTimeout(promise, ms) {\n  const timeout = new Promise((_, reject) =>\n    setTimeout(() => reject(new Error('timeout')), ms),\n  );\n  return Promise.race([promise, timeout]);\n}",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "La course n'annule rien : la requête initiale continue en arrière-plan. Pour vraiment l'interrompre, il faut un `AbortController` passé à `fetch`.",
        },
      ],
      tags: ['promesses'],
    },
  ],
};
