import type { Chapter } from '../../types';

/** TypeScript : affiner un type et prouver qu'on a tout traité. */
export const narrowing: Chapter = {
  id: 'narrowing',
  name: 'Affiner et prouver',
  description: 'Narrowing, unions discriminées, prédicats, null, exhaustivité.',
  questions: [
    {
      id: 'ts.narrowing.001',
      concept: 'ts.narrowing',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Quel est le type de `valeur` dans chacune des deux branches ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'function formater(valeur: string | number) {\n  if (typeof valeur === "string") {\n    // ici ?\n  } else {\n    // et ici ?\n  }\n}',
        },
      ],
      choices: [
        { id: 'a', text: '`string` dans la première, `number` dans la seconde' },
        { id: 'b', text: '`string | number` dans les deux : le type déclaré ne change pas' },
        { id: 'c', text: '`string` dans la première, `string | number` dans la seconde' },
        { id: 'd', text: '`any` dans les deux, après un `typeof`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le compilateur suit le flux de contrôle : un test `typeof` restreint le type dans la branche vraie, et retire la possibilité correspondante dans la branche fausse. On n'a rien à annoter.",
        },
        {
          type: 'paragraph',
          text: "Les autres formes marchent pareil : `instanceof` pour les classes, `in` pour la présence d'une propriété, la comparaison à une valeur littérale, et `Array.isArray`.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "L'affinage se perd dès qu'une fonction peut avoir changé la valeur entre-temps, ou sur une propriété d'objet non `readonly` après un `await`. C'est voulu : le compilateur ne peut plus rien garantir.",
        },
      ],
      tags: ['narrowing'],
    },
    {
      id: 'ts.narrowing.002',
      concept: 'ts.narrowing',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ce code affiche la valeur par défaut quand `limite` vaut 0.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'function paginer(limite?: number) {\n  if (!limite) {\n    limite = 20;\n  }\n  return limite;\n}',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: '`!limite` est vrai pour `undefined`, mais aussi pour `0`. Le test évince donc une valeur parfaitement légitime, et le compilateur ne dit rien : du point de vue des types, la branche est correcte.',
        },
        {
          type: 'paragraph',
          text: "C'est la limite de l'affinage par véracité : il affine bien, mais sur une condition qui ne dit pas ce qu'on croit. Le même piège existe avec la chaîne vide.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "if (limite === undefined) limite = 20; // explicite\nconst valeur = limite ?? 20;            // ou l'opérateur dédié",
        },
      ],
      tags: ['narrowing'],
    },
    {
      id: 'ts.narrowing.003',
      concept: 'ts.discriminated-unions',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Qu'est-ce qui rend cette union affinable par un simple `switch` ?",
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Reponse =\n  | { statut: "chargement" }\n  | { statut: "succes"; donnees: string[] }\n  | { statut: "erreur"; message: string };',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Un membre commun à tous les cas, de type littéral et différent dans chacun : le discriminant',
        },
        { id: 'b', text: 'Le fait que tous les cas soient des objets' },
        { id: 'c', text: "L'ordre des cas dans la déclaration" },
        { id: 'd', text: 'La présence de propriétés optionnelles' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Le discriminant est une propriété présente partout, typée par un littéral distinct. Tester sa valeur suffit alors au compilateur pour savoir exactement quel membre on tient, et donner accès à ses propriétés propres.',
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'switch (reponse.statut) {\n  case "succes":\n    return reponse.donnees.length; // `donnees` existe ici, et seulement ici\n  case "erreur":\n    return reponse.message;\n}',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est le motif qui porte les deux formats de question de cette application, et les blocs de contenu : ajouter un cas casse la compilation là où il faut le traiter, et nulle part ailleurs.",
        },
      ],
      tags: ['narrowing', 'types'],
    },
    {
      id: 'ts.narrowing.004',
      concept: 'ts.discriminated-unions',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Cette union se comporte comme une union discriminée.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Resultat =\n  | { donnees: string[] }\n  | { message: string };\n\nfunction lire(r: Resultat) {\n  if (r.donnees) {\n    return r.donnees.length;\n  }\n}',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Il n'y a pas de membre commun à tester : `r.donnees` n'existe pas sur le second cas, donc l'accès lui-même est une erreur de compilation. Sans discriminant, le compilateur refuse avant même de parler d'affinage.",
        },
        {
          type: 'paragraph',
          text: "Deux sorties possibles : l'opérateur `in`, qui teste la présence d'une propriété, ou l'ajout d'un vrai discriminant, qui est presque toujours le meilleur choix.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'if ("donnees" in r) {\n  return r.donnees.length; // affiné par `in`\n}',
        },
      ],
      tags: ['narrowing'],
    },
    {
      id: 'ts.narrowing.005',
      concept: 'ts.type-guards',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Que change le `: valeur is Utilisateur` dans la signature ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'function estUtilisateur(valeur: unknown): valeur is Utilisateur {\n  return typeof valeur === "object" && valeur !== null && "email" in valeur;\n}',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Il affine le type de l'argument chez l'appelant quand la fonction renvoie `true`",
        },
        { id: 'b', text: 'Il force la fonction à renvoyer un `Utilisateur`' },
        { id: 'c', text: "Il ajoute une vérification au moment de l'exécution" },
        { id: 'd', text: "Rien pour le compilateur : ce n'est que de la documentation" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Sans ce prédicat, la fonction renvoie un simple `boolean` et l'appelant reste avec son `unknown`. Avec lui, le compilateur reporte l'information dans la branche vraie.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'if (estUtilisateur(charge)) {\n  console.log(charge.email); // affiné grâce au prédicat\n}',
        },
      ],
      tags: ['narrowing'],
    },
    {
      id: 'ts.narrowing.006',
      concept: 'ts.type-guards',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Le compilateur refuse ce prédicat, qui ne vérifie pas ce qu'il annonce.",
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'function estEmail(valeur: unknown): valeur is string {\n  return typeof valeur === "number";\n}',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Le compilateur ne vérifie pas que le corps prouve l'affirmation : un prédicat est une « promesse » que l'on fait, pas une démonstration qu'il contrôle. Ce code compile, et affinera vers `string` des valeurs qui sont des nombres.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Un prédicat est donc du même ordre qu'une assertion `as` : un endroit où la sécurité de types repose sur l'auteur. Les deux méritent un test, ou mieux, un schéma de validation qui produit le prédicat à votre place.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'const schema = z.string().email();\nconst estEmail = (v: unknown): v is string => schema.safeParse(v).success;',
        },
      ],
      tags: ['narrowing', 'validation'],
    },
    {
      id: 'ts.narrowing.007',
      concept: 'ts.nullish',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Que valent `a` et `b` quand `compteur` vaut 0 ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'const a = compteur || 10;\nconst b = compteur ?? 10;',
        },
      ],
      choices: [
        { id: 'a', text: '`a` vaut 10, `b` vaut 0' },
        { id: 'b', text: 'Les deux valent 0' },
        { id: 'c', text: 'Les deux valent 10' },
        { id: 'd', text: '`a` vaut 0, `b` vaut 10' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`||` se déclenche sur toute valeur fausse, donc aussi sur `0`, la chaîne vide et `false`. `??` ne se déclenche que sur `null` et `undefined`, ce qui est presque toujours l'intention quand on écrit une valeur par défaut.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: 'Le bug classique : une préférence utilisateur à `0`, `false` ou `""` qui se fait remplacer par la valeur par défaut, et un réglage qu\'on ne peut donc jamais désactiver.',
        },
      ],
      tags: ['null'],
    },
    {
      id: 'ts.narrowing.008',
      concept: 'ts.nullish',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Sans `strictNullChecks`, le compilateur signale l'accès à une propriété d'une valeur qui peut être `null`.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Sans ce drapeau, `null` et `undefined` sont assignables à tous les types : le compilateur ne voit aucun problème, et l'erreur arrive à l'exécution. C'est ce que `strict: true` active, parmi d'autres contrôles.",
        },
        {
          type: 'paragraph',
          text: "Avec le drapeau, `string | null` et `string` deviennent deux types distincts, et le compilateur exige de traiter le cas vide avant tout accès. La plupart des erreurs « cannot read properties of null » disparaissent ainsi avant l'exécution.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Sur un projet existant, l'activer d'un coup produit des centaines d'erreurs. La voie praticable est fichier par fichier, en commençant par le noyau métier, là où le gain est le plus net.",
        },
      ],
      tags: ['null', 'configuration'],
    },
    {
      id: 'ts.narrowing.009',
      concept: 'ts.exhaustiveness',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'À quoi sert cette dernière branche ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'switch (question.format) {\n  case "multiple-choice":\n    return corrigerQcm(question);\n  case "true-false":\n    return corrigerVraiFaux(question);\n  default: {\n    const exhaustif: never = question;\n    throw new Error(`format non géré : ${String(exhaustif)}`);\n  }\n}',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'À faire échouer la compilation le jour où un format est ajouté sans être traité ici',
        },
        { id: 'b', text: 'À attraper les valeurs invalides venues du réseau' },
        { id: 'c', text: 'À satisfaire le compilateur, qui exige un `default`' },
        { id: 'd', text: 'À documenter les formats possibles' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Si tous les cas sont traités, `question` ne peut plus rien valoir dans le `default` : son type est `never`, et l'affectation passe. Ajoutez un format à l'union sans toucher au `switch`, et le type cesse d'être `never` : la compilation échoue, ici, avec un message qui nomme le cas oublié.",
        },
        {
          type: 'paragraph',
          text: "Le `throw` reste utile pour l'exécution, au cas où une valeur inattendue arriverait malgré les types, par exemple depuis une sauvegarde ancienne.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est la différence entre un type qui décrit et un type qui protège : sans cette branche, un format ajouté passerait silencieusement par le `default`, en production.",
        },
      ],
      tags: ['narrowing', 'types'],
    },
    {
      id: 'ts.narrowing.010',
      concept: 'ts.exhaustiveness',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Sur une fonction dont le type de retour est déclaré, un `switch` qui oublie un cas de l'union est signalé même sans branche `never`.",
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Mode = "quiz" | "true-false" | "review";\n\nfunction libelle(mode: Mode): string {\n  switch (mode) {\n    case "quiz":\n      return "Quiz";\n    case "true-false":\n      return "Vrai ou faux";\n  }\n}',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Le cas `review` tombe hors du `switch`, la fonction se termine sans rien renvoyer, et le retour déclaré `string` n'est plus respecté : le compilateur signale un chemin qui ne renvoie rien.",
        },
        {
          type: 'paragraph',
          text: "La protection tient donc à deux conditions : un type de retour déclaré, et aucune branche par défaut. Dès qu'un `default` renvoie quelque chose, le trou est bouché et l'oubli redevient invisible. C'est pour cela que la branche `never` est préférable : elle fonctionne même avec un `default`, et même sur une fonction qui ne renvoie rien.",
        },
      ],
      tags: ['narrowing'],
    },
  ],
};
