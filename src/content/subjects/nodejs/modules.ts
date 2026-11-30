import type { Chapter } from '../../types';

/**
 * Node.js, modules et exécution.
 *
 * Quatre notions, deux questions chacune, posées sur des codes différents :
 * le but est de retomber sur le même piège sans reconnaître l'énoncé.
 */
export const modules: Chapter = {
  id: 'modules',
  name: 'Modules et exécution',
  description: 'CommonJS, ESM, résolution des chemins, cache des modules.',
  questions: [
    {
      id: 'node.modules.001',
      concept: 'node.modules-systems',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Que se passe-t-il à l'exécution de ce fichier ?",
      context: [
        {
          type: 'code',
          language: 'json',
          filename: 'package.json',
          code: '{ "name": "api", "type": "module" }',
        },
        {
          type: 'code',
          language: 'javascript',
          filename: 'server.js',
          code: "const express = require('express');\nconsole.log(typeof express);",
        },
      ],
      choices: [
        { id: 'a', text: "Une ReferenceError : `require` n'est pas défini dans un module ES" },
        { id: 'b', text: 'Le code fonctionne, `require` est toujours disponible' },
        { id: 'c', text: 'Une erreur de syntaxe au chargement du fichier' },
        { id: 'd', text: '`typeof express` affiche `undefined`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: '`"type": "module"` fait lire tous les `.js` du paquet comme des modules ES. Or `require`, `module`, `exports`, `__dirname` et `__filename` sont des variables injectées par l\'enveloppe CommonJS, qui n\'existe pas en ESM : y accéder lève `ReferenceError: require is not defined in ES module scope`.',
        },
        {
          type: 'list',
          ordered: false,
          items: [
            'Garder `require` : retirer la ligne `"type": "module"`, ou renommer le fichier en `.cjs`',
            "Passer en ESM : remplacer par `import express from 'express'`",
            "Cas particulier : `createRequire(import.meta.url)` pour charger un paquet qui n'expose que du CommonJS",
          ],
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Le message parle de « ES module scope » alors que le fichier n'a rien d'ESM à l'œil nu : c'est `package.json` qui décide, pas le contenu du fichier.",
        },
      ],
      tags: ['esm', 'commonjs'],
    },
    {
      id: 'node.modules.002',
      concept: 'node.modules-systems',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Un fichier `.cjs` peut utiliser `import ... from` pour charger un module.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "L'extension `.cjs` force la lecture en CommonJS, quel que soit le `package.json`. La syntaxe `import` statique y est une erreur de syntaxe : le fichier ne se charge même pas.",
        },
        {
          type: 'code',
          language: 'javascript',
          filename: 'script.cjs',
          code: "import fs from 'node:fs';      // SyntaxError: Cannot use import statement outside a module\nconst fs = require('node:fs'); // la forme attendue ici\nconst { readFile } = await import('node:fs/promises'); // possible, en dynamique",
        },
        {
          type: 'paragraph',
          text: 'Le symétrique est vrai : un fichier `.mjs` est toujours lu comme un module ES, et `require` y est indisponible. Les deux extensions servent précisément à trancher sans ambiguïté.',
        },
      ],
      tags: ['esm', 'commonjs'],
    },
    {
      id: 'node.modules.003',
      concept: 'node.module-paths',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Comment obtenir le dossier du fichier courant dans un module ES ?',
      choices: [
        { id: 'a', text: '`import.meta.dirname`, ou `dirname(fileURLToPath(import.meta.url))`' },
        { id: 'b', text: '`__dirname`, comme en CommonJS' },
        { id: 'c', text: '`process.cwd()`' },
        { id: 'd', text: "`path.resolve('.')`" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`__dirname` n'existe pas en ESM. Depuis Node 20.11, `import.meta.dirname` le remplace directement ; avant cela il fallait passer par l'URL du module.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { dirname, join } from 'node:path';\nimport { fileURLToPath } from 'node:url';\n\n// Node 20.11+\nconst here = import.meta.dirname;\n\n// Partout ailleurs\nconst legacy = dirname(fileURLToPath(import.meta.url));\n\nconst template = join(here, 'views', 'index.html');",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "`process.cwd()` est le dossier depuis lequel la commande a été lancée, pas celui du fichier. Un chemin construit dessus marche en développement et casse dès qu'un service est démarré depuis une autre racine, ce qui est le cas sous systemd et dans la plupart des images Docker.",
        },
      ],
      tags: ['esm', 'chemins'],
    },
    {
      id: 'node.modules.004',
      concept: 'node.module-paths',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt:
        "En CommonJS, `require('./config')` trouve aussi bien `./config.js` que `./config/index.js`.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "L'algorithme de résolution CommonJS essaie le chemin exact, puis les extensions connues (`.js`, `.json`, `.node`), puis le dossier du même nom en y cherchant le `main` de son `package.json`, enfin `index.js`.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "En ESM, rien de tout cela : l'extension est obligatoire et un dossier ne se résout pas tout seul. `import config from \"./config\"` échoue avec `ERR_MODULE_NOT_FOUND`, il faut écrire `./config.js`. C'est la source la plus fréquente d'erreurs lors d'une migration vers ESM.",
        },
      ],
      tags: ['commonjs', 'chemins'],
    },
    {
      id: 'node.modules.005',
      concept: 'node.module-cache',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Qu'affiche ce programme ?",
      context: [
        {
          type: 'code',
          language: 'javascript',
          filename: 'counter.js',
          code: 'let count = 0;\nmodule.exports = {\n  increment: () => ++count,\n};',
        },
        {
          type: 'code',
          language: 'javascript',
          filename: 'main.js',
          code: "const a = require('./counter');\nconst b = require('./counter');\n\na.increment();\nb.increment();\nconsole.log(a.increment());",
        },
      ],
      choices: [
        { id: 'a', text: '`3`, les deux `require` renvoient le même objet' },
        { id: 'b', text: '`2`, chaque `require` crée un module neuf' },
        { id: 'c', text: '`1`, chaque appel repart de zéro' },
        { id: 'd', text: 'Une erreur : un module ne peut pas être chargé deux fois' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un module n'est évalué qu'une fois par processus : son résultat est mis en cache sous son chemin résolu, et tout `require` ultérieur renvoie exactement le même objet. `a` et `b` sont la même référence, et le compteur est donc partagé.",
        },
        {
          type: 'paragraph',
          text: "C'est ce qui permet le patron du singleton implicite : un pool de connexions ou un client d'API exporté depuis un module est partagé par tous ceux qui l'importent, sans mécanisme supplémentaire.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Le revers : un module qui garde un état est un état global. En test, il survit d'un cas à l'autre, d'où les remises à zéro explicites du registre de modules.",
        },
      ],
      tags: ['commonjs', 'cache'],
    },
    {
      id: 'node.modules.006',
      concept: 'node.module-cache',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Dans ce module, `createUser` sera bien importable depuis un autre fichier.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          filename: 'users.cjs',
          code: 'function createUser(name) {\n  return { name };\n}\n\nexports = { createUser };',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`exports` n'est qu'une variable locale qui pointe au départ vers `module.exports`. La réaffecter casse ce lien : le module exporte toujours l'objet vide d'origine, et l'import reçoit `{}` sans la moindre erreur.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'exports = { createUser };          // sans effet\nexports.createUser = createUser;   // fonctionne, on mute l’objet\nmodule.exports = { createUser };   // fonctionne, on remplace l’export',
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "La panne est silencieuse : pas d'exception au chargement, juste un `TypeError: createUser is not a function` plus loin, dans un fichier qui n'a rien fait de mal.",
        },
      ],
      tags: ['commonjs', 'exports'],
    },
    {
      id: 'node.modules.007',
      concept: 'node.esm-features',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Où ce code est-il valable ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'const config = await loadConfig();\nexport default config;',
        },
      ],
      choices: [
        { id: 'a', text: 'Dans un module ES seulement : le `await` de haut niveau y est permis' },
        { id: 'b', text: 'Partout, depuis Node 18' },
        { id: 'c', text: 'Nulle part : `await` exige toujours une fonction `async`' },
        { id: 'd', text: 'Dans un fichier CommonJS, à condition de le marquer `async`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le `await` de haut niveau est une fonctionnalité des modules ES : l'évaluation du module devient asynchrone, et les modules qui l'importent attendent qu'elle se termine. En CommonJS, le chargement est synchrone par construction, donc la syntaxe y est refusée.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Pratique pour charger une configuration, mais à manier avec mesure : un module qui attend le réseau au chargement retarde tout ce qui l'importe, et une panne s'y manifeste comme un démarrage qui ne finit jamais.",
        },
      ],
      tags: ['esm'],
    },
    {
      id: 'node.modules.008',
      concept: 'node.esm-features',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Un fichier CommonJS peut charger un paquet qui n'existe qu'en ESM.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: 'Pas avec `require`, qui est synchrone, mais avec `import()` dynamique, qui renvoie une promesse et fonctionne dans les deux systèmes.',
        },
        {
          type: 'code',
          language: 'javascript',
          filename: 'script.cjs',
          code: "const { default: chalk } = await import('chalk'); // dans une fonction async\n\n// ou, hors contexte async :\nimport('chalk').then(({ default: chalk }) => console.log(chalk.green('ok')));",
        },
        {
          type: 'paragraph',
          text: "C'est la porte de sortie quand une dépendance passe en « ESM only » et qu'on ne peut pas migrer tout de suite. Node 22 sait par ailleurs charger certains modules ES depuis `require`, mais l'import dynamique reste la méthode qui marche partout.",
        },
      ],
      tags: ['esm', 'commonjs'],
    },
  ],
};
