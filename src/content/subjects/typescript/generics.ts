import type { Chapter } from '../../types';

/** TypeScript : génériques, types utilitaires et types calculés. */
export const generics: Chapter = {
  id: 'generics',
  name: 'Génériques et types calculés',
  description: 'Paramètres de type, utilitaires, types conditionnels, mappés, littéraux.',
  questions: [
    {
      id: 'ts.generics.001',
      concept: 'ts.generics',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt:
        "Que gagne-t-on à écrire cette fonction avec un paramètre de type plutôt qu'avec `any` ?",
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'function premier<T>(liste: T[]): T | undefined {\n  return liste[0];\n}\n\nfunction premierAny(liste: any[]): any {\n  return liste[0];\n}',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Le lien entre l'entrée et la sortie : avec `T`, le type de l'élément est conservé chez l'appelant",
        },
        { id: 'b', text: "Un contrôle supplémentaire au moment de l'exécution" },
        { id: 'c', text: 'Une fonction plus rapide, car spécialisée à la compilation' },
        { id: 'd', text: 'Rien pour le compilateur, mais le code est plus lisible' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un générique n'ajoute pas de vérification : il **relie** des types entre eux. `premier(utilisateurs)` rend un `Utilisateur | undefined`, alors que la version `any` rend `any`, et éteint la vérification pour tout ce qui suit.",
        },
        {
          type: 'paragraph',
          text: "Le paramètre de type est déduit de l'appel : on écrit rarement `premier<Utilisateur>(...)`, l'inférence suffit presque toujours.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Un générique utilisé une seule fois dans la signature ne relie rien et ne sert à rien : `function f<T>(x: T): string` revient à écrire `unknown`. S'il n'apparaît pas au moins deux fois, il est de trop.",
        },
      ],
      tags: ['génériques'],
    },
    {
      id: 'ts.generics.002',
      concept: 'ts.generics',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Cette fonction accepte n'importe quel argument.",
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'function parNom<T extends { nom: string }>(elements: T[]): T[] {\n  return [...elements].sort((a, b) => a.nom.localeCompare(b.nom));\n}',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "La contrainte `extends` restreint ce que `T` peut être : seules les listes d'objets portant un `nom` de type chaîne sont acceptées. C'est ce qui autorise l'accès à `a.nom` dans le corps.",
        },
        {
          type: 'paragraph',
          text: "La contrainte ne fait pas perdre l'information : le type exact passé ressort intact, avec toutes ses autres propriétés. C'est la différence avec un paramètre annoté `{ nom: string }[]`, qui les effacerait.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'const tries = parNom(utilisateurs); // Utilisateur[], pas { nom: string }[]',
        },
      ],
      tags: ['génériques'],
    },
    {
      id: 'ts.generics.003',
      concept: 'ts.utility-types',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quel type décrit un utilisateur sans son mot de passe ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Utilisateur = {\n  id: string;\n  email: string;\n  motDePasse: string;\n};',
        },
      ],
      choices: [
        { id: 'a', text: '`Omit<Utilisateur, "motDePasse">`' },
        { id: 'b', text: '`Partial<Utilisateur>`' },
        { id: 'c', text: '`Exclude<Utilisateur, "motDePasse">`' },
        { id: 'd', text: '`Utilisateur extends "motDePasse"`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`Omit` retire des clés d'un objet, `Pick` en garde une partie. `Exclude` travaille sur les **unions**, pas sur les objets : il retirerait un membre d'une union de types, ce qui n'a pas de sens ici.",
        },
        {
          type: 'table',
          headers: ['Utilitaire', 'Effet'],
          rows: [
            ['`Pick<T, K>`', 'ne garde que les clés K'],
            ['`Omit<T, K>`', 'retire les clés K'],
            ['`Partial<T>`', 'rend les propriétés optionnelles'],
            ['`Record<K, V>`', 'un objet dont les clés sont K'],
            ['`Exclude<U, M>`', "retire des membres d'une union"],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Dériver plutôt que recopier : si le type source gagne un champ, la version publique suit toute seule, et on n'oublie pas de la mettre à jour.",
        },
      ],
      tags: ['types-utilitaires'],
    },
    {
      id: 'ts.generics.004',
      concept: 'ts.utility-types',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Avec `Partial`, les propriétés imbriquées deviennent elles aussi optionnelles.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Config = {\n  serveur: { hote: string; port: number };\n  debug: boolean;\n};\n\ntype ConfigPartielle = Partial<Config>;',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`Partial` ne travaille qu'au premier niveau : `serveur` devient optionnel, mais s'il est fourni, il doit l'être **en entier**, avec son hôte et son port.",
        },
        {
          type: 'paragraph',
          text: "C'est exactement le piège d'une fonction de fusion de configuration : elle accepte un objet partiel, et refuse `{ serveur: { port: 4000 } }`. Il faut alors un type récursif, écrit à la main.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'type Profond<T> = {\n  [K in keyof T]?: T[K] extends object ? Profond<T[K]> : T[K];\n};',
        },
      ],
      tags: ['types-utilitaires'],
    },
    {
      id: 'ts.generics.005',
      concept: 'ts.conditional-types',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que vaut `Resultat` ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Deballe<T> = T extends Promise<infer U> ? U : T;\n\ntype Resultat = Deballe<Promise<string[]>>;',
        },
      ],
      choices: [
        { id: 'a', text: '`string[]`' },
        { id: 'b', text: '`Promise<string[]>`' },
        { id: 'c', text: '`string`' },
        { id: 'd', text: '`unknown`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: '`infer U` introduit une variable que le compilateur remplit par filtrage : il reconnaît la forme `Promise<quelque chose>` et nomme ce quelque chose `U`. Ici, `string[]`.',
        },
        {
          type: 'paragraph',
          text: "C'est le mécanisme derrière beaucoup d'utilitaires de la bibliothèque standard : `ReturnType`, `Parameters`, `Awaited` sont écrits ainsi.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'type ReturnType<T> = T extends (...args: never[]) => infer R ? R : never;',
        },
      ],
      tags: ['types-calculés'],
    },
    {
      id: 'ts.generics.006',
      concept: 'ts.conditional-types',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Le type `Sans` ci-dessous vaut `string`.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type NonNul<T> = T extends null | undefined ? never : T;\n\ntype Sans = NonNul<string | null>;',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Un type conditionnel appliqué à un paramètre de type nu **se distribue** sur les membres de l'union : le test est fait sur `string` d'un côté, sur `null` de l'autre, et les résultats sont réunis. Ce qui donne `string | never`, soit `string`.",
        },
        {
          type: 'paragraph',
          text: "Cette distribution est parfois gênante. Pour l'empêcher, on entoure les deux côtés du test de crochets, ce qui traite l'union comme un tout.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'type Distribue<T> = T extends string ? "oui" : "non";\ntype A = Distribue<string | number>;   // "oui" | "non"\n\ntype Bloque<T> = [T] extends [string] ? "oui" : "non";\ntype B = Bloque<string | number>;      // "non"',
        },
      ],
      tags: ['types-calculés'],
    },
    {
      id: 'ts.generics.007',
      concept: 'ts.mapped-types',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que produit ce type mappé ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Modifiable<T> = {\n  -readonly [K in keyof T]-?: T[K];\n};',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Le même objet, sans le caractère lecture seule et sans propriété optionnelle',
        },
        { id: 'b', text: 'Un objet dont toutes les propriétés deviennent optionnelles' },
        { id: 'c', text: 'Un objet dont les clés sont inversées avec les valeurs' },
        { id: 'd', text: "Une erreur : `-readonly` n'est pas une syntaxe valide" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un type mappé parcourt les clés et reconstruit l'objet. Les modificateurs se posent avec `+` ou se retirent avec `-` : `-readonly` enlève la lecture seule, `-?` rend les propriétés obligatoires.",
        },
        {
          type: 'paragraph',
          text: "`Partial`, `Required` et `Readonly` ne sont rien d'autre que ces quatre combinaisons, écrites une fois pour toutes dans la bibliothèque standard.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'type Partial<T> = { [K in keyof T]?: T[K] };\ntype Required<T> = { [K in keyof T]-?: T[K] };\ntype Readonly<T> = { readonly [K in keyof T]: T[K] };',
        },
      ],
      tags: ['types-calculés'],
    },
    {
      id: 'ts.generics.008',
      concept: 'ts.mapped-types',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Un type mappé peut renommer les clés au passage.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Evenements<T> = {\n  [K in keyof T as `sur${Capitalize<string & K>}`]: (valeur: T[K]) => void;\n};\n\ntype Handlers = Evenements<{ clic: MouseEvent; touche: KeyboardEvent }>;',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "La clause `as` d'un type mappé transforme chaque clé. Ici, `clic` devient `surClic` et `touche` devient `surTouche`, chacune associée à une fonction qui reçoit la valeur d'origine.",
        },
        {
          type: 'paragraph',
          text: "Renvoyer `never` depuis cette clause **retire** la clé : c'est la façon d'écrire un filtre sur les propriétés, par exemple pour ne garder que celles d'un certain type.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'type ClesChaines<T> = {\n  [K in keyof T as T[K] extends string ? K : never]: T[K];\n};',
        },
      ],
      tags: ['types-calculés'],
    },
    {
      id: 'ts.generics.009',
      concept: 'ts.template-literals',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que décrit le type `Route` ?',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type Methode = "GET" | "POST";\ntype Chemin = "/sujets" | "/statistiques";\n\ntype Route = `${Methode} ${Chemin}`;',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Les quatre combinaisons possibles, comme `"GET /sujets"` ou `"POST /statistiques"`',
        },
        { id: 'b', text: "N'importe quelle chaîne contenant une méthode et un chemin" },
        { id: 'c', text: 'Un objet à deux propriétés, méthode et chemin' },
        { id: 'd', text: 'Simplement `string` : les types littéraux ne se combinent pas' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un type de gabarit littéral se distribue sur les unions qu'il contient : deux méthodes et deux chemins donnent quatre chaînes exactes, et rien d'autre n'est accepté.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "La combinatoire explose vite : trois unions de dix membres font mille types, et le compilateur refuse au-delà d'une certaine taille. C'est une technique pour des ensembles petits et fermés.",
        },
      ],
      tags: ['types-calculés'],
    },
    {
      id: 'ts.generics.010',
      concept: 'ts.template-literals',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ce type accepte `"--color-accent"` et refuse `"accent"`.',
      context: [
        {
          type: 'code',
          language: 'typescript',
          code: 'type VariableCss = `--${string}`;',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: 'Un gabarit peut contenir `string` comme partie variable : il décrit alors une **forme** de chaîne. Toute chaîne commençant par deux tirets convient, les autres sont refusées.',
        },
        {
          type: 'paragraph',
          text: "C'est utile pour des conventions qu'on veut faire respecter par le compilateur plutôt que par la relecture : un préfixe de variable CSS, un identifiant d'événement, un nom de clé de cache.",
        },
        {
          type: 'code',
          language: 'typescript',
          code: 'type CleCache = `utilisateur:${string}` | `session:${string}`;',
        },
      ],
      tags: ['types-calculés'],
    },
  ],
};
