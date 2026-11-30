import type { Chapter } from '../../types';

/**
 * JavaScript, fondamentaux.
 *
 * Chapitre d'amorçage : il sert à valider le moteur de bout en bout avec les
 * deux formats. Chaque question doit rester vérifiable, et les explications
 * disent *pourquoi*, pas seulement quoi.
 */
export const basics: Chapter = {
  id: 'basics',
  name: 'Fondamentaux',
  description: 'Types, portée, égalité, et les pièges que tout le monde croise une fois.',
  questions: [
    {
      id: 'js.basics.001',
      concept: 'js.types',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Que renvoie `typeof null` ?',
      choices: [
        { id: 'a', text: "'object'" },
        { id: 'b', text: "'null'" },
        { id: 'c', text: "'undefined'" },
        { id: 'd', text: 'Une TypeError' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`typeof null` renvoie `'object'`. Ce n'est pas une subtilité de conception, c'est un bug de la première implémentation de JavaScript en 1995 qui n'a jamais pu être corrigé sans casser le web existant.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "typeof null;        // 'object'\ntypeof undefined;   // 'undefined'\ntypeof [];          // 'object'\ntypeof function () {}; // 'function'",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Tester un objet avec `typeof x === 'object'` laisse donc passer `null`. Le test juste est `x !== null && typeof x === 'object'`.",
        },
      ],
      tags: ['types'],
    },
    {
      id: 'js.basics.002',
      concept: 'js.equality',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Quelle est la différence entre `==` et `===` ?',
      choices: [
        {
          id: 'a',
          text: '`==` convertit les types avant de comparer, `===` compare type et valeur',
        },
        { id: 'b', text: '`===` est plus rapide, mais les deux comparent de la même façon' },
        { id: 'c', text: '`==` compare les références, `===` compare les valeurs' },
        { id: 'd', text: '`===` ne fonctionne que sur les nombres et les chaînes' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`==` applique la coercition de type : les deux opérandes sont convertis vers un type commun avant comparaison. `===` compare d'abord le type, et renvoie `false` immédiatement s'il diffère.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "'1' == 1;    // true\n'1' === 1;   // false\nnull == undefined;   // true\nnull === undefined;  // false\n[] == false; // true  (!)",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Utilise `===` par défaut. La seule exception courante et défendable est `x == null`, qui teste `null` et `undefined` d'un coup.",
        },
      ],
      tags: ['égalité'],
    },
    {
      id: 'js.basics.003',
      concept: 'js.scope',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt:
        "`const` empêche la réassignation de la variable, mais pas la modification de l'objet qu'elle référence.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: '`const` porte sur la liaison, pas sur la valeur. La variable ne peut plus pointer ailleurs, mais si elle pointe vers un objet ou un tableau, son contenu reste modifiable.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const user = { name: 'Alex' };\nuser.name = 'Alexandre'; // autorisé\nuser = {};               // TypeError: Assignment to constant variable",
        },
        {
          type: 'paragraph',
          text: 'Pour geler réellement le contenu, il faut `Object.freeze()`, et encore : le gel est superficiel, les objets imbriqués restent modifiables.',
        },
      ],
      tags: ['portée'],
    },
    {
      id: 'js.basics.004',
      concept: 'js.scope',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Que se passe-t-il à l'exécution de ce code ?",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'console.log(value);\nlet value = 42;',
        },
      ],
      choices: [
        { id: 'a', text: 'Une ReferenceError : `value` est dans sa zone morte temporelle' },
        { id: 'b', text: 'Affiche `undefined`' },
        { id: 'c', text: 'Affiche `42`' },
        { id: 'd', text: 'Une SyntaxError au chargement du fichier' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Les déclarations `let` et `const` sont bien hissées en haut de leur bloc, mais elles ne sont pas initialisées : entre le début du bloc et la ligne de déclaration, la variable existe sans être accessible. C'est la « temporal dead zone », et y accéder lève une `ReferenceError`.",
        },
        {
          type: 'paragraph',
          text: 'Avec `var`, le même code afficherait `undefined` : la déclaration est hissée et initialisée à `undefined`.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Ce comportement est une bonne nouvelle : il transforme en erreur franche ce que `var` laissait passer silencieusement, c'est-à-dire lire une variable avant de l'avoir définie.",
        },
      ],
      tags: ['portée', 'hoisting'],
    },
    {
      id: 'js.basics.005',
      concept: 'js.types',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: "`typeof NaN` renvoie `'number'`.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "`NaN` signifie « Not a Number », mais c'est une valeur du type `number` définie par la norme IEEE 754 : elle représente le résultat d'une opération numérique qui n'a pas de réponse numérique.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "typeof NaN;        // 'number'\nNaN === NaN;       // false (seule valeur non égale à elle-même)\nNumber.isNaN(NaN); // true  (le bon test)",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "`isNaN('abc')` renvoie `true` parce qu'il convertit d'abord son argument. Préfère toujours `Number.isNaN`, qui ne convertit rien.",
        },
      ],
      tags: ['types'],
    },
    {
      id: 'js.basics.006',
      concept: 'js.arrays',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Quelle différence entre `map` et `forEach` sur un tableau ?',
      choices: [
        { id: 'a', text: '`map` renvoie un nouveau tableau, `forEach` renvoie `undefined`' },
        { id: 'b', text: "`map` modifie le tableau d'origine, `forEach` non" },
        { id: 'c', text: '`forEach` peut être interrompu par `break`, `map` non' },
        { id: 'd', text: 'Aucune : `map` est un alias de `forEach`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: '`map` transforme : il construit un nouveau tableau de la même longueur avec les valeurs renvoyées par la fonction. `forEach` parcourt pour produire un effet de bord et renvoie `undefined`.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'const prices = [10, 20];\nconst withTax = prices.map((p) => p * 1.2); // [12, 24]\nconst nothing = prices.forEach((p) => p * 1.2); // undefined',
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Utiliser `map` sans se servir de son résultat est le signe qu'il fallait écrire `forEach` : le lecteur cherche une transformation qui n'existe pas. Ni l'un ni l'autre ne peut être interrompu par `break` : pour ça, il faut `for...of`, `some` ou `every`.",
        },
      ],
      tags: ['tableaux'],
    },
    {
      id: 'js.basics.007',
      concept: 'js.this',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Les fonctions fléchées ont leur propre `this`.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Une fonction fléchée ne crée pas de liaison `this` : elle utilise celui de la portée où elle a été écrite. C'est précisément la raison de son existence, et ce qui a rendu obsolète le `const self = this` des années 2010.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const timer = {\n  seconds: 0,\n  startBroken() {\n    setInterval(function () {\n      this.seconds += 1; // `this` n'est plus `timer`\n    }, 1000);\n  },\n  start() {\n    setInterval(() => {\n      this.seconds += 1; // `this` reste `timer`\n    }, 1000);\n  },\n};",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Corollaire : une fonction fléchée ne convient pas comme méthode d'objet dont on attend un `this` dynamique, ni comme constructeur, ni pour un gestionnaire d'événement qui compte sur `this` pour désigner l'élément.",
        },
      ],
      tags: ['fonctions', 'this'],
    },
    {
      id: 'js.basics.008',
      concept: 'js.numbers',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Pourquoi `0.1 + 0.2 === 0.3` est-il `false` ?',
      choices: [
        {
          id: 'a',
          text: 'Les nombres sont des flottants binaires 64 bits : 0,1 et 0,2 ne sont pas représentables exactement',
        },
        { id: 'b', text: 'JavaScript arrondit toujours à deux décimales' },
        { id: 'c', text: 'Parce que `===` ne compare pas correctement les nombres décimaux' },
        { id: 'd', text: 'À cause de la précision de la virgule flottante propre à JavaScript' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Tous les nombres JavaScript sont des flottants double précision IEEE 754. En base 2, 0,1 et 0,2 sont périodiques, donc stockés approchés : leur somme vaut 0,30000000000000004.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: '0.1 + 0.2;            // 0.30000000000000004\n0.1 + 0.2 === 0.3;    // false\nMath.abs(0.1 + 0.2 - 0.3) < Number.EPSILON; // true',
        },
        {
          type: 'paragraph',
          text: "Ce n'est pas une particularité du langage : Python, Java ou C donnent le même résultat. Pour de la monnaie, la règle est de travailler en centimes entiers, ou avec une bibliothèque de décimaux.",
        },
      ],
      tags: ['nombres'],
    },
  ],
};
