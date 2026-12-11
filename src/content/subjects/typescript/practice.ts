import type { Chapter } from '../../types';

/** TypeScript au contact du réel : assertions, rigueur, frontières, déclarations. */
export const practice: Chapter = {
  id: 'practice',
  name: 'Au contact du réel',
  description: 'satisfies, assertions, drapeaux de rigueur, données venues du dehors, .d.ts.',
  questions: [
    {
      id: 'ts.practice.001',
      concept: 'ts.satisfies',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Que permet `satisfies` que l'annotation ne permet pas ?",
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Encres = Record<string, string>;\n\nconst annote: Encres = { violet: "#5928ff", menthe: "#4fd6c8" };\nconst verifie = { violet: "#5928ff", menthe: "#4fd6c8" } satisfies Encres;',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Vérifier la conformité tout en gardant le type précis : `verifie.violet` existe, `annote.violet` aussi mais `annote.inconnu` passerait',
        },
        { id: 'b', text: "Convertir la valeur au type demandé au moment de l'exécution" },
        { id: 'c', text: 'Rendre les propriétés en lecture seule' },
        { id: 'd', text: "Rien : c'est une autre écriture de la même chose" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "L'annotation remplace le type inféré par celui qu'on déclare : on gagne la vérification et on perd la précision. `satisfies` vérifie sans remplacer : les clés exactes restent connues.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "annote.inconnu;   // accepté : Record<string, string> autorise n'importe quelle clé\nverifie.inconnu;  // erreur : la clé n'existe pas sur l'objet réel",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le cas d'usage courant : une table de configuration que l'on veut à la fois contrainte par un type et parcourue par ses clés réelles, par exemple pour en dériver une union.",
        },
      ],
      tags: ['types'],
    },
    {
      id: 'ts.practice.002',
      concept: 'ts.satisfies',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Le type `Mode` vaut ici `"quiz" | "true-false"`.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'const modes = ["quiz", "true-false"] as const satisfies readonly string[];\n\ntype Mode = (typeof modes)[number];',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`as const` fige les littéraux, `satisfies` vérifie au passage qu'on a bien écrit des chaînes, et l'indexation par `[number]` transforme le tuple en union de ses éléments.",
        },
        {
          type: 'paragraph',
          text: "L'intérêt est d'avoir « une seule source » : la liste sert de valeur à l'exécution, pour itérer ou valider, et de type à la compilation. Ajouter un mode à la liste étend le type, et tous les `switch` exhaustifs du projet signalent ce qu'il reste à traiter.",
        },
      ],
      tags: ['types', 'inférence'],
    },
    {
      id: 'ts.practice.003',
      concept: 'ts.assertions',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Que fait `as` au moment de l'exécution ?",
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'const age = reponse.age as number;\nconsole.log(age.toFixed(2));',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Rien : les types disparaissent à la compilation, aucune conversion n'a lieu",
        },
        { id: 'b', text: 'Il convertit la valeur en nombre, comme `Number()`' },
        { id: 'c', text: "Il lève une erreur si la valeur n'est pas un nombre" },
        { id: 'd', text: 'Il arrondit la valeur' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Une assertion est une affirmation faite au compilateur, pas une opération. Si `reponse.age` contient la chaîne `"36"`, le code compile et `age.toFixed` échoue à l\'exécution avec une erreur qui ne parle pas de types.',
        },
        {
          type: 'paragraph',
          text: "La conversion, elle, s'écrit : `Number(reponse.age)`, suivie d'une vérification.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "C'est la raison pour laquelle un `as` sur une donnée venue du réseau ne prouve rien : il déplace simplement le moment où l'on découvre le problème, du compilateur vers l'utilisateur.",
        },
      ],
      tags: ['assertions'],
    },
    {
      id: 'ts.practice.004',
      concept: 'ts.assertions',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Le compilateur accepte cette ligne sans se plaindre.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'const utilisateur = "bonjour" as unknown as Utilisateur;',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: 'Le double passage par `unknown` contourne le garde-fou : `as` refuse les conversions entre types sans rapport, mais tout est assignable à `unknown`, et `unknown` est assertable vers tout. La chaîne est donc acceptée comme un utilisateur.',
        },
        {
          type: 'callout',
          variant: 'warning',
          text: '`as unknown as` est un aveu : on force quelque chose que le compilateur refuse à juste titre. Son seul usage défendable est un test, ou un contournement temporaire commenté. En code de production, il mérite une question en revue.',
        },
      ],
      tags: ['assertions'],
    },
    {
      id: 'ts.practice.005',
      concept: 'ts.strict-flags',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que change `noUncheckedIndexedAccess` sur ce code ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'const premier = questions[0];\nconsole.log(premier.prompt);',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "L'accès par index rend `Question | undefined` : la seconde ligne devient une erreur tant que le cas vide n'est pas traité",
        },
        { id: 'b', text: "Il interdit purement et simplement l'accès par index" },
        { id: 'c', text: "Il ajoute une vérification de bornes à l'exécution" },
        { id: 'd', text: 'Rien : ce drapeau ne concerne que les objets, pas les tableaux' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Sans ce drapeau, TypeScript ment par commodité : il prétend que `questions[0]` est forcément une `Question`, alors que le tableau peut être vide. Avec, le type reflète la réalité.',
        },
        {
          type: 'paragraph',
          text: "C'est bruyant au début, et c'est le prix d'une classe entière d'erreurs qui disparaît : les `cannot read properties of undefined` sur un tableau vide ou une clé absente.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "`strict: true` ne l'active « pas » : il faut le poser à part, comme `exactOptionalPropertyTypes` ou `noImplicitOverride`. Croire que `strict` suffit est l'erreur la plus répandue sur ce point.",
        },
      ],
      tags: ['configuration'],
    },
    {
      id: 'ts.practice.006',
      concept: 'ts.strict-flags',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: '`strict: true` active notamment `strictNullChecks` et `noImplicitAny`.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: '`strict` est un interrupteur de famille : il allume `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization` et `useUnknownInCatchVariables`, entre autres.',
        },
        {
          type: 'paragraph',
          text: "Les deux qui changent le plus la vie quotidienne sont `strictNullChecks`, qui sépare `string` de `string | null`, et `useUnknownInCatchVariables`, qui donne `unknown` à la variable d'un `catch` plutôt que `any`.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'try {\n  risque();\n} catch (error) {\n  // error est `unknown` : il faut vérifier avant de lire `error.message`\n  if (error instanceof Error) console.error(error.message);\n}',
        },
      ],
      tags: ['configuration'],
    },
    {
      id: 'ts.practice.007',
      concept: 'ts.runtime-boundary',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Que garantit le type `Utilisateur` dans ce code ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'const reponse = await fetch("/api/me");\nconst utilisateur: Utilisateur = await reponse.json();\n\nconsole.log(utilisateur.email.toLowerCase());',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Rien à l'exécution : `json()` rend `any`, l'annotation est une affirmation non vérifiée",
        },
        { id: 'b', text: 'Que la réponse a bien la forme attendue, sinon `json()` échoue' },
        { id: 'c', text: 'Que les champs manquants valent `undefined`' },
        { id: 'd', text: "Que la réponse est validée, parce que le type vient d'une interface" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`reponse.json()` rend `any` : l'annotation ne fait que donner un nom à une supposition. Si l'API renvoie autre chose, un champ renommé ou un `null`, la compilation reste verte et l'erreur apparaît chez l'utilisateur.",
        },
        {
          type: 'paragraph',
          text: "Le typage statique s'arrête à la frontière du programme. Au-delà, il faut une vérification à l'exécution, et c'est exactement le rôle d'un schéma.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'const utilisateur = schemaUtilisateur.parse(await reponse.json());\n// le type vient du schéma : une seule définition, vérifiée pour de vrai',
        },
      ],
      tags: ['validation'],
    },
    {
      id: 'ts.practice.008',
      concept: 'ts.runtime-boundary',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Déclarer les types à la main en plus du schéma de validation est une bonne façon de rester clair.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'const schema = z.object({ id: z.string(), email: z.string().email() });\n\ntype Utilisateur = { id: string; email: string };',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Deux définitions de la même chose finissent toujours par divergir : on ajoute un champ au schéma, pas au type, et le compilateur ne peut pas le savoir puisque les deux sont valides séparément.',
        },
        {
          type: 'paragraph',
          text: "Le type doit être « dérivé » du schéma, qui devient la source unique. C'est ce que fait cette application pour ses contenus pédagogiques.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'type Utilisateur = z.infer<typeof schema>; // une seule définition à maintenir',
        },
      ],
      tags: ['validation'],
    },
    {
      id: 'ts.practice.009',
      concept: 'ts.declarations',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Une dépendance JavaScript sans types fait échouer la compilation. Quelle est la bonne réponse ?',
      choices: [
        {
          id: 'a',
          text: "Installer son paquet `@types/...` s'il existe, sinon écrire un fichier `.d.ts` qui déclare ce qu'on utilise",
        },
        { id: 'b', text: 'Passer `allowJs` à vrai dans la configuration' },
        { id: 'c', text: 'Importer le paquet avec `as any` à chaque appel' },
        { id: 'd', text: 'Changer de dépendance : une bibliothèque sans types est inutilisable' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Beaucoup de paquets anciens ont leurs types publiés à part, par la communauté, sous `@types`. Quand il n'y en a pas, un fichier de déclaration de quelques lignes suffit : on ne décrit que ce qu'on emploie.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'declare module "vieille-lib" {\n  export function formater(valeur: string): string;\n}',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Écrire soi-même la déclaration a un effet secondaire utile : on documente la surface réellement utilisée, et la mise à jour de la dépendance devient plus facile à évaluer.',
        },
      ],
      tags: ['déclarations'],
    },
    {
      id: 'ts.practice.010',
      concept: 'ts.declarations',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Les fichiers `.d.ts` produisent du code à l'exécution.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Un fichier de déclaration ne contient que des types : il disparaît à la compilation, comme toutes les annotations. Il décrit un code qui existe ailleurs, il ne le fournit pas.',
        },
        {
          type: 'paragraph',
          text: "D'où une erreur fréquente : déclarer un module qui n'est pas installé fait taire le compilateur, et l'import échoue à l'exécution avec `MODULE_NOT_FOUND`. La déclaration n'a jamais vérifié que le paquet était là.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Les `.d.ts` générés par `declaration: true` servent à l'inverse : publier un paquet avec ses types, pour que ses utilisateurs aient l'autocomplétion sans embarquer les sources.",
        },
      ],
      tags: ['déclarations'],
    },
  ],
};
