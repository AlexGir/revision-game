import type { Chapter } from '../../types';

/**
 * TypeScript, le système de types.
 *
 * Cinq notions, deux questions chacune, sur des codes différents : ce qui est
 * testé est la compréhension du modèle, pas la mémoire d'un exemple.
 */
export const system: Chapter = {
  id: 'system',
  name: 'Le système de types',
  description: 'Typage structurel, any et unknown, unions, littéraux, type ou interface.',
  questions: [
    {
      id: 'ts.system.001',
      concept: 'ts.structural',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Ce code compile-t-il, et pourquoi ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'interface Point {\n  x: number;\n  y: number;\n}\n\nclass Vecteur {\n  constructor(\n    public x: number,\n    public y: number,\n  ) {}\n}\n\nconst p: Point = new Vecteur(1, 2);',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Oui : le typage est structurel, `Vecteur` a la forme attendue, aucun `implements` n'est nécessaire",
        },
        { id: 'b', text: 'Non : `Vecteur` doit déclarer `implements Point`' },
        { id: 'c', text: 'Non : une classe ne peut pas satisfaire une interface sans la nommer' },
        { id: 'd', text: 'Oui, mais seulement parce que les propriétés sont publiques' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "TypeScript compare les **formes**, pas les noms : tout objet qui porte un `x` et un `y` de type `number` est un `Point`. C'est l'inverse de Java ou C#, où il faut déclarer la parenté.",
        },
        {
          type: 'paragraph',
          text: "`implements` existe quand même, mais il ne sert qu'à vérifier au moment de la déclaration que la classe respecte bien la forme. Il ne crée aucun lien dont le reste du code aurait besoin.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Conséquence pratique : un objet littéral, une valeur venue d'un test ou une classe d'une autre bibliothèque conviennent, du moment que la forme y est.",
        },
      ],
      tags: ['types'],
    },
    {
      id: 'ts.system.002',
      concept: 'ts.structural',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Les deux affectations ci-dessous sont acceptées par le compilateur.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type User = { name: string };\n\nconst depuisUneVariable = { name: "Ada", age: 36 };\nconst a: User = depuisUneVariable;\n\nconst b: User = { name: "Ada", age: 36 };',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "La première passe : la variable a bien la forme attendue, et une propriété en trop ne gêne pas le typage structurel. La seconde échoue, parce qu'un **objet littéral** affecté directement subit un contrôle de propriétés excédentaires.",
        },
        {
          type: 'paragraph',
          text: "Ce contrôle supplémentaire n'est pas une incohérence : un littéral écrit sur place avec une propriété inconnue est presque toujours une faute de frappe ou un malentendu, alors qu'une variable réutilisée ailleurs a sa vie propre.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "const b: User = { name: \"Ada\", age: 36 };\n// Object literal may only specify known properties, and 'age' does not exist in type 'User'",
        },
      ],
      tags: ['types'],
    },
    {
      id: 'ts.system.003',
      concept: 'ts.any-unknown-never',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quelle est la différence entre `any` et `unknown` ?',
      choices: [
        {
          id: 'a',
          text: "`unknown` accepte n'importe quelle valeur mais interdit de s'en servir avant de l'avoir affinée ; `any` désactive toute vérification",
        },
        { id: 'b', text: "`unknown` n'accepte que les types primitifs, `any` accepte tout" },
        { id: 'c', text: '`any` est une erreur de compilation en mode strict, `unknown` non' },
        { id: 'd', text: 'Aucune : `unknown` est un alias moderne de `any`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Les deux acceptent tout en entrée. La différence est en sortie : avec `any`, le compilateur vous laisse faire n'importe quoi de la valeur, et la vérification s'éteint en silence là où elle passe. Avec `unknown`, il faut prouver ce qu'on tient avant de l'utiliser.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'function traiter(valeur: unknown) {\n  valeur.toUpperCase();          // erreur : valeur est de type unknown\n  if (typeof valeur === "string") {\n    valeur.toUpperCase();        // ici, c\'est une string\n  }\n}',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Règle utile : aux frontières (JSON, `catch`, API sans types), écrire `unknown` et affiner. `any` ne devrait apparaître que le temps d'une migration, et se voir.",
        },
      ],
      tags: ['types'],
    },
    {
      id: 'ts.system.004',
      concept: 'ts.any-unknown-never',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Le type de retour inféré pour cette fonction est `never`.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'function echouer(message: string) {\n  throw new Error(message);\n}',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`never` est le type des valeurs qui n'existent pas : une fonction qui lève toujours, ou qui boucle sans fin, ne renvoie jamais rien, pas même `undefined`.",
        },
        {
          type: 'paragraph',
          text: "Cela sert au-delà de la curiosité : le compilateur sait qu'un appel à cette fonction termine le flux, donc le code qui suit est inatteignable et les variables restent correctement affinées.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "`never` est aussi l'union vide, ce qui explique son autre usage : une variable de type `never` n'accepte aucune valeur, et c'est sur quoi repose la vérification d'exhaustivité d'un `switch`.",
        },
      ],
      tags: ['types'],
    },
    {
      id: 'ts.system.005',
      concept: 'ts.union-intersection',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'À quoi peut-on accéder sur une valeur de type union, sans rien affiner ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Chien = { nom: string; aboie: () => void };\ntype Chat = { nom: string; ronronne: () => void };\n\nfunction presenter(animal: Chien | Chat) {\n  // ?\n}',
        },
      ],
      choices: [
        { id: 'a', text: 'Seulement aux membres présents dans **tous** les cas, donc `nom`' },
        { id: 'b', text: "À tous les membres des deux types, l'union les réunit" },
        { id: 'c', text: "À aucun membre : il faut toujours affiner d'abord" },
        { id: 'd', text: "À ceux du premier type de l'union" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une union dit « l'une de ces formes, on ne sait pas laquelle ». Seul ce qui est garanti dans tous les cas est accessible : ici `nom`. Pour atteindre `aboie`, il faut d'abord prouver qu'on tient un `Chien`.",
        },
        {
          type: 'paragraph',
          text: "C'est l'intersection qui fait l'inverse : `Chien & Chat` possède **tous** les membres des deux. Le vocabulaire déroute, parce que l'union des types donne l'intersection des membres accessibles.",
        },
        {
          type: 'table',
          headers: ['Écriture', 'Valeurs acceptées', 'Membres accessibles'],
          rows: [
            ['`Chien | Chat`', 'un chien ou un chat', 'ceux communs aux deux'],
            ['`Chien & Chat`', 'les deux à la fois', 'tous'],
          ],
        },
      ],
      tags: ['types'],
    },
    {
      id: 'ts.system.006',
      concept: 'ts.union-intersection',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Le type `Identifiant` ci-dessous peut recevoir une valeur.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Identifiant = string & number;',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Aucune valeur n'est à la fois une chaîne et un nombre : l'intersection de deux primitifs incompatibles vaut `never`. Le type est valide, il est simplement impossible à satisfaire.",
        },
        {
          type: 'paragraph',
          text: "L'intersection n'est utile qu'entre objets, où elle fusionne les formes. Entre primitifs, c'est presque toujours qu'on voulait écrire une union.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: "type Identifiant = string | number; // ce qu'on voulait\ntype Tracable = Utilisateur & { tracéLe: Date }; // l'usage normal",
        },
      ],
      tags: ['types'],
    },
    {
      id: 'ts.system.007',
      concept: 'ts.literal-widening',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quels sont les types inférés pour `a` et `b` ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'const a = "quiz";\nlet b = "quiz";',
        },
      ],
      choices: [
        { id: 'a', text: '`a` vaut le type littéral `"quiz"`, `b` vaut `string`' },
        { id: 'b', text: 'Les deux valent `string`' },
        { id: 'c', text: 'Les deux valent le type littéral `"quiz"`' },
        { id: 'd', text: '`a` vaut `string`, `b` vaut le type littéral `"quiz"`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Une liaison `const` ne peut plus changer : son type reste le littéral exact. Une liaison `let` pourra recevoir autre chose, donc TypeScript élargit au type général.',
        },
        {
          type: 'paragraph',
          text: 'Cela compte dès qu\'une fonction attend une union de littéraux : passer `b` échoue, parce que `string` est trop large pour `"quiz" | "true-false"`.',
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Même piège avec un objet : les propriétés d'un objet littéral sont élargies, même déclaré en `const`. C'est pour cela qu'un objet de configuration passé à une fonction typée finement échoue parfois sans raison apparente.",
        },
      ],
      tags: ['inférence'],
    },
    {
      id: 'ts.system.008',
      concept: 'ts.literal-widening',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Avec `as const`, les propriétés deviennent en lecture seule et gardent leur valeur exacte comme type.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'const config = { mode: "quiz", longueur: 10 } as const;',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: '`as const` fait deux choses d\'un coup : il fige les propriétés en lecture seule et empêche l\'élargissement. `config.mode` vaut `"quiz"` et non `string`, `config.longueur` vaut `10` et non `number`.',
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'const sans = { mode: "quiz" };          // { mode: string }\nconst avec = { mode: "quiz" } as const; // { readonly mode: "quiz" }\n\nconst modes = ["quiz", "true-false"] as const; // readonly ["quiz", "true-false"]\ntype Mode = (typeof modes)[number];            // "quiz" | "true-false"',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La dernière ligne est le motif à retenir : une liste écrite une seule fois sert à la fois de valeur à l'exécution et de type à la compilation, sans risque de les voir divergir.",
        },
      ],
      tags: ['inférence'],
    },
    {
      id: 'ts.system.009',
      concept: 'ts.type-vs-interface',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Qu'est-ce qu'un alias `type` permet et qu'une `interface` ne permet pas ?",
      choices: [
        {
          id: 'a',
          text: "Nommer une union, un type calculé ou un primitif : une interface ne décrit qu'une forme d'objet",
        },
        { id: 'b', text: 'Être étendu : une interface ne peut pas hériter' },
        { id: 'c', text: 'Être utilisé par une classe' },
        { id: 'd', text: 'Rien : les deux sont strictement équivalents' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une interface décrit la forme d'un objet et rien d'autre. Un alias nomme **n'importe quel** type : une union, un littéral, un tuple, un type conditionnel ou mappé.",
        },
        {
          type: 'table',
          headers: ['Besoin', 'Écriture'],
          rows: [
            ['Union, tuple, type calculé', '`type`'],
            ["Forme d'objet étendue par d'autres", "l'un ou l'autre"],
            ['Fusion de déclarations', '`interface` seulement'],
          ],
        },
        {
          type: 'paragraph',
          text: "Les deux s'étendent, se laissent implémenter par une classe et se mélangent. La question ne mérite donc pas de débat d'équipe : on prend `interface` pour une forme publique extensible, `type` pour tout le reste.",
        },
      ],
      tags: ['types'],
    },
    {
      id: 'ts.system.010',
      concept: 'ts.type-vs-interface',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Ce code compile, et `Fenetre` possède les deux propriétés.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'interface Fenetre {\n  titre: string;\n}\n\ninterface Fenetre {\n  largeur: number;\n}',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Deux interfaces du même nom **fusionnent**. C'est ce qui permet d'ajouter des propriétés à un type déclaré par une bibliothèque, par exemple pour étendre `Request` d'Express avec l'utilisateur authentifié.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'declare global {\n  namespace Express {\n    interface Request {\n      user?: Utilisateur;\n    }\n  }\n}',
        },
        {
          type: 'callout',
          variant: 'warning',
          text: 'Le revers : la fusion est silencieuse. Deux interfaces du même nom dans un même projet se complètent au lieu de signaler le doublon. Avec `type`, la redéclaration est une erreur franche.',
        },
      ],
      tags: ['types'],
    },
  ],
};
