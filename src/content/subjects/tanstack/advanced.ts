import type { Chapter } from '../../types';

/** TanStack Query : écrire, et les cas réels. Énoncés en version 5. */
export const advanced: Chapter = {
  id: 'advanced',
  name: 'Mutations et cas réels',
  description:
    'Mutations, invalidation, mise à jour optimiste, requêtes dépendantes, pagination, rendu serveur.',
  questions: [
    {
      id: 'tanstack.advanced.001',
      concept: 'tanstack.mutations',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Pourquoi la liste ne se met-elle pas à jour après cette mutation ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'const { mutate } = useMutation({\n  mutationFn: enregistrerSession,\n});',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Rien ne dit au cache que la liste a changé : il faut invalider la clé concernée après le succès',
        },
        { id: 'b', text: 'Parce que `mutate` doit être appelé dans un effet' },
        { id: 'c', text: 'Parce que la mutation a besoin de sa propre clé de cache' },
        {
          id: 'd',
          text: 'Parce que les mutations rechargent toutes les requêtes, ce qui annule le changement',
        },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une mutation n'est qu'un appel réseau : elle ne devine pas quelles données du cache elle a rendues fausses. C'est à l'appelant de le déclarer, et l'invalidation marque les entrées comme périmées, ce qui déclenche leur rechargement.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "const client = useQueryClient();\n\nconst { mutate } = useMutation({\n  mutationFn: enregistrerSession,\n  onSuccess: () => {\n    client.invalidateQueries({ queryKey: ['sessions'] });\n  },\n});",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Structurer les clés par domaine rend ces invalidations simples : toutes les requêtes de sessions commencent par la même racine, et une seule invalidation les couvre.',
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.advanced.002',
      concept: 'tanstack.mutations',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "`mutate` rend une promesse que l'on peut attendre.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`mutate` ne rend rien : il déclenche, et on observe le résultat par les rappels ou par l'état de la mutation. C'est `mutateAsync` qui rend une promesse, et qui rejette en cas d'erreur.",
        },
        {
          type: 'paragraph',
          text: 'La distinction a une conséquence pratique : avec `mutateAsync`, une erreur non attrapée devient un rejet non géré. Les rappels de `mutate` suffisent dans la plupart des écrans.',
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'try {\n  await mutateAsync(valeurs);\n  fermerDialogue();\n} catch {\n  // sinon : rejet non géré dans la console\n}',
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.advanced.003',
      concept: 'tanstack.optimistic',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que manque-t-il à cette mise à jour optimiste ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: "useMutation({\n  mutationFn: basculerFavori,\n  onMutate: (id) => {\n    client.setQueryData(['favoris'], (anciens) => [...anciens, id]);\n  },\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "La sauvegarde de l'état précédent et son rétablissement en cas d'échec : sans cela, l'écran garde un changement qui n'a pas eu lieu",
        },
        { id: 'b', text: 'Un appel à `invalidateQueries` dans `onMutate`' },
        { id: 'c', text: 'Le passage de la clé dans les options de la mutation' },
        { id: 'd', text: "Rien : la bibliothèque rétablit l'état automatiquement" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Rien n'est rétabli tout seul. Le motif complet comporte quatre gestes : annuler les requêtes en cours sur la clé, prendre un instantané, écrire la valeur optimiste, et rendre l'instantané comme contexte pour le rétablir si la mutation échoue.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "onMutate: async (id) => {\n  await client.cancelQueries({ queryKey: ['favoris'] });\n  const precedent = client.getQueryData(['favoris']);\n  client.setQueryData(['favoris'], (anciens) => [...anciens, id]);\n  return { precedent };\n},\nonError: (_erreur, _id, contexte) => {\n  client.setQueryData(['favoris'], contexte.precedent);\n},\nonSettled: () => {\n  client.invalidateQueries({ queryKey: ['favoris'] });\n},",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "L'annulation n'est pas décorative : une requête partie avant la mutation peut répondre après, et réécrire l'ancienne valeur par-dessus la nouvelle.",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.advanced.004',
      concept: 'tanstack.optimistic',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Une mise à jour optimiste est toujours préférable à l'attente de la réponse.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Elle convient aux actions réversibles et presque toujours réussies : marquer un favori, cocher une case, aimer un message. Le gain est une interface qui répond instantanément.',
        },
        {
          type: 'paragraph',
          text: "Elle est mauvaise pour une action dont l'échec a des conséquences visibles ou coûteuses : un paiement, un envoi, une suppression. Annoncer un succès puis se dédire est plus déroutant qu'un court instant d'attente.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le critère n'est pas technique mais d'expérience : l'utilisateur peut-il assumer le retour arrière sans perdre confiance, et sans avoir agi en fonction de ce qu'on lui a affirmé à tort ?",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.advanced.005',
      concept: 'tanstack.enabled',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Comment faire dépendre une requête du résultat d'une autre ?",
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: "const { data: profil } = useQuery({ queryKey: ['profil'], queryFn: lireProfil });",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Avec `enabled`, qui empêche le déclenchement tant que la donnée nécessaire n'est pas là",
        },
        { id: 'b', text: 'En appelant le second `useQuery` dans une condition' },
        { id: 'c', text: 'En imbriquant les deux appels dans la même `queryFn`' },
        { id: 'd', text: 'En déclarant la seconde requête dans un effet' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un hook ne s'appelle pas conditionnellement : c'est `enabled` qui porte la condition. La requête reste déclarée, et attend simplement d'avoir de quoi partir.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "const { data: stats } = useQuery({\n  queryKey: ['stats', profil?.id],\n  queryFn: () => lireStats(profil!.id),\n  enabled: profil?.id !== undefined,\n});",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Une requête désactivée est au statut « en attente » sans rien charger : il faut donc distinguer, à l'affichage, « on attend une dépendance » de « on charge », sous peine d'un squelette qui ne finit jamais.",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.advanced.006',
      concept: 'tanstack.enabled',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Une cascade de requêtes dépendantes est toujours plus lente que des requêtes parallèles.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Par construction : la seconde ne peut pas commencer avant la fin de la première, donc les latences s'additionnent. Deux fois deux cents millisecondes font quatre cents, là où deux requêtes parallèles en prennent deux cents.",
        },
        {
          type: 'paragraph',
          text: "La question utile n'est donc pas « comment accélérer la cascade » mais « peut-on l'éviter » : souvent, une adresse qui rend les deux données d'un coup, ou un identifiant déjà connu de l'URL, la supprime.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Quand la cascade est inévitable, elle est au moins visible dans le code : c'est une dépendance explicite, et non une attente cachée dans une suite d'effets.",
        },
      ],
      tags: ['tanstack', 'performance'],
    },
    {
      id: 'tanstack.advanced.007',
      concept: 'tanstack.pagination',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Qu'est-ce qui est obligatoire dans une requête infinie en version 5 ?",
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'useInfiniteQuery({\n  queryKey: cle,\n  queryFn: ({ pageParam }) => lirePage(pageParam),\n  getNextPageParam: (derniere) => derniere.curseurSuivant,\n});',
        },
      ],
      choices: [
        {
          id: 'a',
          text: '`initialPageParam`, qui donne le point de départ : la version 5 ne le déduit plus',
        },
        { id: 'b', text: '`getPreviousPageParam`, désormais requis avec `getNextPageParam`' },
        { id: 'c', text: 'Un `staleTime` explicite' },
        { id: 'd', text: 'Rien : cette requête est complète' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "La version 4 passait `undefined` comme premier paramètre de page, ce qui obligeait chaque `queryFn` à gérer ce cas. La version 5 exige une valeur initiale déclarée, et le type de `pageParam` cesse d'être incertain.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'useInfiniteQuery({\n  queryKey: cle,\n  queryFn: ({ pageParam }) => lirePage(pageParam),\n  initialPageParam: null,\n  getNextPageParam: (derniere) => derniere.curseurSuivant ?? null,\n});',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Rendre `null` ou `undefined` depuis `getNextPageParam` est le signal de fin : c'est ce qui fait passer `hasNextPage` à faux.",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.advanced.008',
      concept: 'tanstack.pagination',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Recharger une requête infinie de dix pages relance les dix requêtes.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Une requête infinie est une seule entrée de cache contenant toutes ses pages : la rafraîchir les recharge dans l'ordre, pour garder un ensemble cohérent. Avec dix pages chargées, c'est dix appels.",
        },
        {
          type: 'paragraph',
          text: "C'est une raison de se méfier de l'invalidation large sur un flux très déroulé, et une raison de préférer, après une mutation, une écriture ciblée dans le cache plutôt qu'un rechargement complet.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "`maxPages` limite le nombre de pages conservées : l'empreinte mémoire et le coût de rechargement restent bornés, au prix du rechargement des pages oubliées si l'utilisateur remonte.",
        },
      ],
      tags: ['tanstack', 'performance'],
    },
    {
      id: 'tanstack.advanced.009',
      concept: 'tanstack.ssr',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Comment éviter un chargement visible quand les données ont déjà été lues sur le serveur ?',
      choices: [
        {
          id: 'a',
          text: "Précharger côté serveur, sérialiser le cache, et le réhydrater côté client dans une frontière d'hydratation",
        },
        {
          id: 'b',
          text: 'Passer les données en propriétés et appeler `setQueryData` dans un effet',
        },
        { id: 'c', text: "Mettre `staleTime` à l'infini" },
        { id: 'd', text: 'Désactiver les requêtes au premier rendu' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Le serveur remplit un client de requêtes, le déshydrate en données sérialisables, et le client reconstruit le cache avant le premier rendu. La requête trouve donc sa donnée en place et ne charge rien.',
        },
        {
          type: 'code',
          language: 'tsx',
          code: "const client = new QueryClient();\nawait client.prefetchQuery({ queryKey: ['sujets'], queryFn: lireSujets });\n\nreturn (\n  <HydrationBoundary state={dehydrate(client)}>\n    <Liste />\n  </HydrationBoundary>\n);",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Le composant s'appelait `Hydrate` en version 4. Et un client de requêtes doit être créé par requête serveur : un client partagé entre deux visiteurs leur ferait partager leurs données.",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.advanced.010',
      concept: 'tanstack.ssr',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Avec des composants serveur qui chargent déjà les données, TanStack Query devient inutile.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Pour un affichage de lecture rendu côté serveur, il n'apporte effectivement rien : la donnée arrive avec le HTML, et ajouter un cache client serait une complexité sans contrepartie.",
        },
        {
          type: 'paragraph',
          text: 'Il reste utile pour ce que le serveur ne fait pas : un état qui vit après le premier rendu. Une liste filtrée en direct, une recherche, un rechargement périodique, une mise à jour optimiste, un partage de donnée entre composants éloignés.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Le bon critère est le nombre de lectures après le premier rendu. Zéro ou une : le serveur suffit. Beaucoup, avec des écritures entre temps : un cache client gagne sa place.',
        },
      ],
      tags: ['tanstack'],
    },
  ],
};
