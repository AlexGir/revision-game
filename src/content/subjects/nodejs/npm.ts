import type { Chapter } from '../../types';

/** Node.js, npm et dépendances. */
export const npm: Chapter = {
  id: 'npm',
  name: 'npm et dépendances',
  description: 'Semver, lockfile, dépendances de production, champ exports.',
  questions: [
    {
      id: 'node.npm.001',
      concept: 'node.semver',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quelles versions `"express": "^4.18.2"` autorise-t-il ?',
      choices: [
        { id: 'a', text: 'De 4.18.2 incluse à 5.0.0 exclue' },
        { id: 'b', text: 'Uniquement 4.18.2' },
        { id: 'c', text: 'De 4.18.2 à 4.19.0 exclue' },
        { id: 'd', text: 'Toutes les versions supérieures ou égales à 4.18.2' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le `^` autorise tout ce qui ne change pas le premier nombre non nul : correctifs et versions mineures passent, la majeure non. C'est le pari du versionnage sémantique, à savoir qu'une mineure n'introduit pas de rupture.",
        },
        {
          type: 'table',
          headers: ['Intervalle', 'Autorise'],
          rows: [
            ['`^4.18.2`', '>= 4.18.2 et < 5.0.0'],
            ['`~4.18.2`', '>= 4.18.2 et < 4.19.0'],
            ['`4.18.2`', 'cette version seulement'],
            ['`^0.3.1`', '>= 0.3.1 et < 0.4.0, la majeure étant nulle'],
          ],
        },
        {
          type: 'callout',
          variant: 'warning',
          text: 'Le cas `0.x` surprend souvent : avant la 1.0, chaque mineure peut tout casser, et `^` en tient compte en se comportant comme `~`.',
        },
      ],
      tags: ['npm'],
    },
    {
      id: 'node.npm.002',
      concept: 'node.semver',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt:
        'Avec `"zod": "^3.24.1"` dans le manifeste, deux installations à six mois d\'intervalle donnent la même version.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "L'intervalle autorise les mineures suivantes : une installation faite plus tard peut récupérer 3.25, 3.30 ou n'importe quelle version compatible publiée entre-temps. Le manifeste décrit ce qui est **acceptable**, pas ce qui est **installé**.",
        },
        {
          type: 'paragraph',
          text: "C'est le rôle du fichier de verrouillage : il fige la version exacte de chaque paquet, dépendances indirectes comprises. Sans lui, deux machines n'ont pas le même arbre, et l'intégration continue ne teste pas ce qui part en production.",
        },
      ],
      tags: ['npm'],
    },
    {
      id: 'node.npm.003',
      concept: 'node.lockfile',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quelle commande employer dans une image Docker ou en intégration continue ?',
      choices: [
        {
          id: 'a',
          text: '`npm ci` : il installe exactement le fichier de verrouillage et échoue si le manifeste en diverge',
        },
        { id: 'b', text: '`npm install`, qui met les dépendances à jour au passage' },
        { id: 'c', text: '`npm update`, pour partir des versions les plus récentes' },
        { id: 'd', text: '`npm install --force`, pour ignorer les conflits de pairs' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`npm ci` supprime `node_modules`, lit uniquement le fichier de verrouillage et n'y touche jamais. L'installation est reproductible et plus rapide, et un verrou désynchronisé fait échouer la construction au lieu de produire une image différente de ce qui a été testé.",
        },
        {
          type: 'paragraph',
          text: "`npm install` fait l'inverse : il peut résoudre à nouveau, modifier le verrou, et laisser une image contenant des versions que personne n'a testées.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Même logique avec pnpm : `pnpm install --frozen-lockfile`, qui est d'ailleurs le comportement par défaut en intégration continue.",
        },
      ],
      tags: ['npm', 'production'],
    },
    {
      id: 'node.npm.004',
      concept: 'node.lockfile',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Figer toutes les versions du manifeste, sans accent circonflexe ni tilde, rend le fichier de verrouillage inutile.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Les versions figées ne concernent que les dépendances **directes**. Celles de vos dépendances gardent leurs propres intervalles, et c'est là que vit l'essentiel de l'arbre : plusieurs centaines de paquets dont vous n'avez jamais entendu parler.",
        },
        {
          type: 'paragraph',
          text: "Le fichier de verrouillage fige l'arbre entier, avec les empreintes d'intégrité de chaque archive. C'est aussi ce qui permet de repérer qu'un paquet a changé de contenu sans changer de version.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Ajouter le verrou au fichier d'exclusion de Git est l'erreur qui rend les incidents impossibles à reproduire : « ça marche chez moi » devient littéralement vrai, puisque les arbres diffèrent.",
        },
      ],
      tags: ['npm'],
    },
    {
      id: 'node.npm.005',
      concept: 'node.dependency-types',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Où déclarer `typescript` dans un projet d'API compilée avant d'être livrée ?",
      choices: [
        {
          id: 'a',
          text: 'Dans `devDependencies` : il sert à construire, pas à exécuter',
        },
        { id: 'b', text: 'Dans `dependencies`, sans quoi la compilation échouera en production' },
        { id: 'c', text: 'Dans `peerDependencies`, comme tout outil partagé' },
        { id: 'd', text: 'Dans `optionalDependencies`, pour que son absence ne bloque rien' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "La distinction porte sur l'exécution : ce dont le programme a besoin **pour tourner** va dans `dependencies`, le reste dans `devDependencies`. Un compilateur, un outil de test ou un formateur appartiennent à la seconde catégorie.",
        },
        {
          type: 'paragraph',
          text: "Dans une image Docker à plusieurs étapes, l'étape de construction installe tout, l'image finale n'emporte que les dépendances de production. L'image est plus petite, et sa surface d'attaque aussi.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Un paquet rangé au mauvais endroit se voit tard : tout fonctionne en développement, où tout est installé, et l'image de production tombe sur `MODULE_NOT_FOUND` au premier démarrage.",
        },
      ],
      tags: ['npm', 'production'],
    },
    {
      id: 'node.npm.006',
      concept: 'node.dependency-types',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: '`npm ci --omit=dev` installe quand même les `devDependencies`.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`--omit=dev` les laisse de côté : c'est exactement ce qu'on veut dans l'étape finale d'une image, ou sur un serveur qui ne fait qu'exécuter.",
        },
        {
          type: 'code',
          language: 'dockerfile',
          code: 'RUN npm ci              # étape de construction : tout est nécessaire\nRUN npm run build\nRUN npm ci --omit=dev   # image finale : seulement ce qui tourne',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le gain n'est pas que la taille : chaque dépendance embarquée en production est du code exécutable en plus, et donc une faille potentielle de plus à surveiller.",
        },
      ],
      tags: ['npm', 'production'],
    },
    {
      id: 'node.npm.007',
      concept: 'node.package-exports',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "Un import qui fonctionnait échoue après une mise à jour. Que s'est-il probablement passé ?",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "import { formatDate } from 'ma-lib/dist/utils/date.js';\n// ERR_PACKAGE_PATH_NOT_EXPORTED",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Le paquet a adopté un champ `exports` qui ne déclare pas ce chemin interne',
        },
        { id: 'b', text: 'Le fichier a été renommé, un chemin corrigé suffira' },
        { id: 'c', text: 'Le paquet est passé en ESM, il faut utiliser `require`' },
        { id: 'd', text: 'Le champ `main` a disparu du manifeste du paquet' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le champ `exports` définit la surface publique d'un paquet : ce qui n'y figure pas devient inaccessible, même si le fichier existe toujours sur le disque. C'est volontaire, et c'est ce qui permet aux auteurs de réorganiser leur code sans casser leurs utilisateurs.",
        },
        {
          type: 'code',
          language: 'json',
          filename: 'package.json',
          code: '{\n  "exports": {\n    ".": "./dist/index.js",\n    "./date": "./dist/utils/date.js"\n  }\n}',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La leçon vaut dans les deux sens : importer un chemin interne d'une dépendance est un emprunt qui se paiera, et déclarer `exports` sur ses propres paquets évite que d'autres en dépendent.",
        },
      ],
      tags: ['npm', 'esm'],
    },
    {
      id: 'node.npm.008',
      concept: 'node.package-exports',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Avec un champ `exports` déclaré, un fichier du paquet non listé reste importable par son chemin.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Dès qu'`exports` existe, il est exhaustif : tout chemin non déclaré est refusé avec `ERR_PACKAGE_PATH_NOT_EXPORTED`. Le champ `main`, lui, n'était qu'un point d'entrée par défaut et ne bloquait rien.",
        },
        {
          type: 'paragraph',
          text: "C'est aussi le mécanisme qui permet de servir deux versions d'un même module selon le contexte : une entrée `import` pour l'ESM, une entrée `require` pour CommonJS, une entrée `types` pour TypeScript.",
        },
      ],
      tags: ['npm', 'esm'],
    },
  ],
};
