import type { Chapter } from '../../types';

/**
 * TanStack Query : le cache. Les énoncés portent sur la version 5, qui a
 * renommé plusieurs options de la 4.
 */
export const basics: Chapter = {
  id: 'basics',
  name: 'Le cache de requêtes',
  description:
    'Clés, fraîcheur et ramassage, états, déclencheurs de rechargement, données initiales.',
  questions: [
    {
      id: 'tanstack.basics.001',
      concept: 'tanstack.query-key',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quel est le défaut de cette requête ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: "useQuery({\n  queryKey: ['sujet'],\n  queryFn: () => lireSujet(id),\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'La clé ne contient pas `id` : deux sujets différents partagent la même entrée de cache, et le second affiche les données du premier',
        },
        { id: 'b', text: 'La clé doit être une chaîne, pas un tableau' },
        { id: 'c', text: '`queryFn` ne peut pas être une fonction fléchée' },
        { id: 'd', text: 'Il manque un `staleTime`, obligatoire en version 5' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "La clé est l'identité de la donnée en cache. Si elle ne varie pas avec `id`, la bibliothèque considère qu'il s'agit de la même donnée : elle sert celle qu'elle a déjà, et ne recharge pas en changeant de sujet.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "useQuery({\n  queryKey: ['sujet', id],\n  queryFn: () => lireSujet(id),\n});",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La règle tient en une phrase : tout ce que `queryFn` lit doit figurer dans la clé. C'est la même discipline que le tableau de dépendances d'un effet, et elle s'oublie de la même façon.",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.basics.002',
      concept: 'tanstack.query-key',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ces deux clés désignent la même entrée de cache.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: "['questions', { sujet: 'docker', mode: 'quiz' }]\n['questions', { mode: 'quiz', sujet: 'docker' }]",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Les clés sont comparées par une égalité structurelle insensible à l'ordre des propriétés d'un objet : deux objets aux mêmes paires sont la même clé. L'ordre des éléments du tableau, lui, compte.",
        },
        {
          type: 'paragraph',
          text: "C'est ce qui rend l'invalidation partielle possible : invalider `['questions']` touche toutes les requêtes dont la clé commence par là, quels que soient les filtres qui suivent.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "queryClient.invalidateQueries({ queryKey: ['questions'] }); // toutes les variantes",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.basics.003',
      concept: 'tanstack.stale-gc',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Quelle est la différence entre `staleTime` et `gcTime` ?',
      choices: [
        {
          id: 'a',
          text: "`staleTime` dit combien de temps la donnée est considérée fraîche ; `gcTime` combien de temps elle reste en cache après que plus aucun composant ne l'utilise",
        },
        { id: 'b', text: 'Ce sont deux noms de la même option, le second remplaçant le premier' },
        { id: 'c', text: '`gcTime` est la durée avant le premier chargement' },
        { id: 'd', text: '`staleTime` concerne le serveur, `gcTime` le client' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Les deux minuteurs répondent à deux questions distinctes : « faut-il recharger ? » et « faut-il oublier ? ». Une donnée périmée reste affichée et sert de contenu immédiat pendant qu'un rechargement a lieu en arrière-plan.",
        },
        {
          type: 'table',
          headers: ['Option', 'Défaut', 'Question'],
          rows: [
            ['`staleTime`', '0', 'la donnée est-elle encore fraîche ?'],
            ['`gcTime`', '5 minutes', 'quand jeter une entrée devenue inutilisée ?'],
          ],
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "`gcTime` s'appelait `cacheTime` en version 4. Le renommage a été fait précisément parce que le nom laissait croire qu'il s'agissait de la durée de validité du cache, ce qui est le rôle de `staleTime`.",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.basics.004',
      concept: 'tanstack.stale-gc',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Avec le réglage par défaut, revenir sur un écran déclenche un rechargement.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`staleTime` vaut zéro par défaut : la donnée est périmée dès son arrivée. Au remontage du composant, la bibliothèque affiche immédiatement ce qu'elle a et lance une requête pour vérifier.",
        },
        {
          type: 'paragraph',
          text: "Ce défaut est volontaire et conservateur : plutôt montrer vite puis corriger que risquer d'afficher une donnée vieille sans le savoir. Pour une donnée qui change peu, un `staleTime` explicite supprime ce trafic.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "useQuery({\n  queryKey: ['catalogue'],\n  queryFn: lireCatalogue,\n  staleTime: 60 * 60 * 1000, // une heure : le catalogue ne bouge pas en session\n});",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.basics.005',
      concept: 'tanstack.states',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Quelle valeur faut-il tester pour afficher un squelette seulement au premier chargement ?',
      choices: [
        { id: 'a', text: "`isPending`, qui signale l'absence de donnée en cache" },
        { id: 'b', text: '`isFetching`, vrai pendant toute requête en cours' },
        { id: 'c', text: '`isRefetching`, vrai à chaque rechargement' },
        { id: 'd', text: '`status === "idle"`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`isPending` dit qu'il n'y a rien à montrer : c'est le seul cas où un squelette est justifié. `isFetching` est vrai aussi pendant les rechargements d'arrière-plan, où la donnée précédente est affichée.",
        },
        {
          type: 'paragraph',
          text: "Tester `isFetching` pour un squelette produit le défaut visuel classique : l'écran repasse en chargement à chaque retour de focus, alors que les données sont là.",
        },
        {
          type: 'table',
          headers: ['Valeur', 'Signification'],
          rows: [
            ['`isPending`', 'aucune donnée en cache'],
            ['`isFetching`', 'une requête est en cours, donnée affichée ou non'],
            ['`isLoading`', 'les deux à la fois : premier chargement en cours'],
          ],
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.basics.006',
      concept: 'tanstack.states',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Une requête en erreur perd les données qu'elle avait déjà chargées.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`data` reste disponible quand un rechargement échoue : le statut passe à `error`, mais la dernière donnée connue est conservée. On peut donc continuer à afficher l'écran et signaler discrètement que la mise à jour a échoué.",
        },
        {
          type: 'paragraph',
          text: "C'est un choix de conception utile sur un réseau instable : perdre l'affichage à cause d'un rechargement raté serait une régression par rapport à ne rien recharger du tout.",
        },
        {
          type: 'code',
          language: 'tsx',
          code: '{donnees ? <Liste donnees={donnees} /> : <Squelette />}\n{estEnErreur && <Bandeau>Mise à jour impossible</Bandeau>}',
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.basics.007',
      concept: 'tanstack.refetch',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quels événements déclenchent un rechargement par défaut ?',
      choices: [
        {
          id: 'a',
          text: "Le montage d'un composant, le retour du focus sur la fenêtre et la reconnexion au réseau, si la donnée est périmée",
        },
        { id: 'b', text: 'Uniquement un appel explicite à `refetch`' },
        { id: 'c', text: 'Un minuteur toutes les trente secondes' },
        { id: 'd', text: 'Chaque rendu du composant' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Ces trois moments correspondent aux instants où la donnée a pu changer sans qu'on le sache : on revient sur l'écran, on revient sur l'onglet, le réseau revient. Le rechargement n'a lieu que si la donnée est périmée.",
        },
        {
          type: 'paragraph',
          text: "Chacun se désactive, et la question vaut d'être posée écran par écran : sur un formulaire à moitié rempli, un rechargement au retour du focus peut surprendre l'utilisateur.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'useQuery({\n  queryKey: cle,\n  queryFn: charger,\n  refetchOnWindowFocus: false,\n});',
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.basics.008',
      concept: 'tanstack.refetch',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Changer la clé de requête relance le chargement.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: "const { data } = useQuery({\n  queryKey: ['questions', sujet],\n  queryFn: () => lireQuestions(sujet),\n});",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Une clé différente désigne une autre donnée : la bibliothèque n'a rien pour cette entrée et lance la requête. C'est le mécanisme de réaction, et il remplace l'effet qu'on aurait écrit à la main.",
        },
        {
          type: 'paragraph',
          text: "Par défaut, l'écran repasse en attente le temps du chargement. Pour garder l'affichage précédent pendant la transition, on fournit comme substitut la donnée déjà présente.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "import { keepPreviousData } from '@tanstack/react-query';\n\nuseQuery({\n  queryKey: ['questions', sujet],\n  queryFn: () => lireQuestions(sujet),\n  placeholderData: keepPreviousData, // remplace keepPreviousData: true de la version 4\n});",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.basics.009',
      concept: 'tanstack.initial-data',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Quelle différence entre `initialData` et `placeholderData` ?',
      choices: [
        {
          id: 'a',
          text: "`initialData` est écrite dans le cache et traitée comme une vraie donnée ; `placeholderData` n'est qu'un affichage provisoire, non mis en cache",
        },
        { id: 'b', text: 'Aucune : `placeholderData` est le nouveau nom' },
        { id: 'c', text: '`placeholderData` est écrite dans le cache, `initialData` non' },
        { id: 'd', text: '`initialData` ne fonctionne que côté serveur' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: '`initialData` prétend être le résultat de la requête : elle entre dans le cache, et son âge compte pour `staleTime`. Si elle est partielle ou vieille, elle peut rester affichée sans rechargement.',
        },
        {
          type: 'paragraph',
          text: "`placeholderData` ne touche pas au cache : la requête reste considérée comme en attente, `isPlaceholderData` le signale, et le rechargement a lieu normalement. C'est le bon choix pour un contenu d'attente crédible.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le test pratique : si la donnée vient réellement du serveur, par exemple d'un rendu serveur ou d'une liste déjà chargée, `initialData` est honnête. Si elle est approximative, c'est un substitut.",
        },
      ],
      tags: ['tanstack'],
    },
    {
      id: 'tanstack.basics.010',
      concept: 'tanstack.initial-data',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Cette donnée initiale sera considérée comme fraîche pendant une minute.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'useQuery({\n  queryKey: cle,\n  queryFn: charger,\n  initialData: depuisLeServeur,\n  initialDataUpdatedAt: horodatageDuRendu,\n  staleTime: 60_000,\n});',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: '`initialDataUpdatedAt` dit quand la donnée a été produite : la fraîcheur est comptée depuis ce moment, pas depuis le montage. Si le rendu serveur a eu lieu il y a quarante secondes, il reste vingt secondes de fraîcheur.',
        },
        {
          type: 'paragraph',
          text: "Sans cette option, la donnée serait réputée neuve au montage, et l'écran pourrait afficher une minute de plus un contenu déjà périmé.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est exactement le problème que résout l'hydratation du cache depuis le serveur, qui transporte l'horodatage avec la donnée.",
        },
      ],
      tags: ['tanstack'],
    },
  ],
};
