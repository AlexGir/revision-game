import type { Chapter } from '../../types';

/** Node.js, processus : configuration, arguments, sous-processus, signaux. */
export const processChapter: Chapter = {
  id: 'process',
  name: 'Processus et configuration',
  description: "Variables d'environnement, arguments, sous-processus, signaux.",
  questions: [
    {
      id: 'node.process.001',
      concept: 'node.env-config',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Le serveur écoute sur un port inattendu. Pourquoi ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const port = process.env.PORT || 3000;\n\n// PORT=0 dans l'environnement\napp.listen(port);",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "`'0'` est une chaîne non vide, donc `port` vaut `'0'` : Node choisit un port libre au hasard",
        },
        { id: 'b', text: '`||` remplace `0` par 3000, le serveur écoute sur 3000' },
        { id: 'c', text: '`process.env.PORT` vaut le nombre 0, donc 3000 par `||`' },
        { id: 'd', text: 'Une erreur : un port doit être un nombre' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Les variables d'environnement sont « toujours des chaînes ». `'0'` est vrai au sens booléen, donc `||` ne s'applique pas, et le port 0 demande au système d'attribuer un port libre : le serveur démarre sans erreur, sur une adresse que personne ne connaît.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const port = Number(process.env.PORT ?? 3000);\nif (!Number.isInteger(port)) throw new Error('PORT invalide');",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Même piège avec un drapeau : `process.env.DEBUG` vaut `'false'`, qui est vrai. Valider la configuration au démarrage, avec un schéma, coûte dix lignes et supprime toute cette famille de surprises.",
        },
      ],
      tags: ['configuration'],
    },
    {
      id: 'node.process.002',
      concept: 'node.env-config',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt:
        "Si `DATABASE_URL` n'est pas définie, ce code échoue au démarrage avec un message clair.",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'const db = connect(process.env.DATABASE_URL);',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Une variable absente vaut `undefined`, sans la moindre erreur. Le programme démarre, et la panne survient plus tard, ailleurs, avec un message qui ne parle pas de configuration : « cannot read properties of undefined », ou une connexion vers une adresse vide.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { z } from 'zod';\n\nconst env = z\n  .object({ DATABASE_URL: z.string().url(), PORT: z.coerce.number().default(3000) })\n  .parse(process.env); // échoue au démarrage, en nommant la variable fautive",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Échouer vite et bruyamment au démarrage est exactement ce qu'on veut en production : l'orchestrateur voit le conteneur mourir et garde l'ancienne version, au lieu de mettre en ligne un service à moitié configuré.",
        },
      ],
      tags: ['configuration'],
    },
    {
      id: 'node.process.003',
      concept: 'node.argv',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Pour `node scripts/import.mjs data.csv --dry-run`, que vaut `process.argv[2]` ?',
      choices: [
        { id: 'a', text: "`'data.csv'` : les deux premières entrées sont Node et le script" },
        { id: 'b', text: "`'--dry-run'`" },
        { id: 'c', text: "`'scripts/import.mjs'`" },
        { id: 'd', text: "`'node'`" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`process.argv[0]` est le chemin de l'exécutable Node, `[1]` celui du script exécuté. Les arguments de la commande commencent donc à l'indice 2.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const [file, ...flags] = process.argv.slice(2);\n\n// Node 18.3+ : un analyseur intégré, sans dépendance\nimport { parseArgs } from 'node:util';\nconst { values, positionals } = parseArgs({ options: { 'dry-run': { type: 'boolean' } }, allowPositionals: true });",
        },
      ],
      tags: ['cli'],
    },
    {
      id: 'node.process.004',
      concept: 'node.argv',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Dans ce script, la comparaison est vraie quand on lance `node seed.mjs 100`.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'const count = process.argv[2];\nconsole.log(count === 100);',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Comme pour l'environnement et pour les paramètres d'URL, tout ce qui vient de l'extérieur est du texte : `count` vaut `'100'`, et la comparaison stricte avec un nombre est fausse.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const count = Number.parseInt(process.argv[2] ?? '10', 10);\nif (Number.isNaN(count)) throw new Error('nombre attendu');",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Trois frontières, une seule règle : variables d'environnement, arguments de ligne de commande et paramètres d'URL arrivent en chaînes, et doivent être convertis puis validés au même endroit.",
        },
      ],
      tags: ['cli'],
    },
    {
      id: 'node.process.005',
      concept: 'node.child-process',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Quel est le danger de ce code ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "import { exec } from 'node:child_process';\n\napp.post('/convert', (req, res) => {\n  exec(`convert ${req.body.filename} output.png`, () => res.end());\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: '`exec` passe par un shell : un nom de fichier comme `a.png; rm -rf /` exécute la seconde commande',
        },
        { id: 'b', text: '`exec` est synchrone et bloque la boucle le temps de la conversion' },
        { id: 'c', text: '`exec` ne peut pas dépasser 200 ko de sortie, le reste est perdu' },
        { id: 'd', text: 'Aucun : les arguments sont échappés automatiquement' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: '`exec` construit une ligne de commande interprétée par un shell : point-virgule, barre verticale, accent grave et substitutions y ont leur sens habituel. Une valeur venue du client devient une commande.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { execFile } from 'node:child_process';\n\n// Les arguments sont passés tels quels au programme, sans shell\nexecFile('convert', [req.body.filename, 'output.png'], (error) => res.end());",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: '`spawn` et `execFile` sans `shell: true` donnent la même protection. Et valider la valeur reste nécessaire : sans shell, un nom de fichier reste un chemin, avec tout ce que cela permet de remonter.',
        },
      ],
      tags: ['sous-processus', 'sécurité'],
    },
    {
      id: 'node.process.006',
      concept: 'node.child-process',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Ce code est à l'abri d'une injection de commande.",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "spawn('git', ['clone', repoUrl], { shell: true });",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: '`shell: true` annule justement la protection : les arguments sont réassemblés en une ligne de commande, puis interprétés par un shell. Une URL contenant `;` ou `&&` redevient exécutable.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "spawn('git', ['clone', repoUrl]); // sans shell : les arguments restent des arguments",
        },
        {
          type: 'paragraph',
          text: "`shell: true` ne sert qu'à profiter de ce qu'un shell apporte : les jokers, les redirections, l'enchaînement. Dès qu'une valeur extérieure entre dans la commande, ce confort devient une faille.",
        },
      ],
      tags: ['sous-processus', 'sécurité'],
    },
    {
      id: 'node.process.007',
      concept: 'node.signals',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quel signal un `Ctrl+C` envoie-t-il au processus au premier plan ?',
      choices: [
        { id: 'a', text: '`SIGINT`, que le programme peut intercepter' },
        { id: 'b', text: '`SIGKILL`, qui termine immédiatement le processus' },
        { id: 'c', text: '`SIGTERM`, comme un arrêt de conteneur' },
        { id: 'd', text: '`SIGHUP`, comme la fermeture du terminal' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`Ctrl+C` envoie `SIGINT`, qui demande poliment l'arrêt. Un orchestrateur, lui, envoie `SIGTERM`. Les deux s'interceptent, et méritent le même traitement : cesser d'accepter du travail, finir ce qui est en cours, sortir.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "for (const signal of ['SIGINT', 'SIGTERM']) {\n  process.on(signal, () => shutdown(signal));\n}",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "En développement, écouter `SIGINT` sans jamais terminer donne un serveur qu'un `Ctrl+C` ne tue plus. Prévoir une sortie forcée au bout de quelques secondes évite d'aller chercher le gestionnaire de tâches.",
        },
      ],
      tags: ['processus'],
    },
    {
      id: 'node.process.008',
      concept: 'node.signals',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ce gestionnaire permet de sauvegarder avant un `kill -9`.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "process.on('SIGKILL', async () => {\n  await flushBuffers();\n  process.exit(0);\n});",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`SIGKILL` ne s'intercepte pas : le noyau arrête le processus sans lui laisser la main, et `SIGSTOP` est dans le même cas. Ce gestionnaire ne sera jamais appelé.",
        },
        {
          type: 'paragraph',
          text: "C'est précisément pourquoi un orchestrateur envoie d'abord `SIGTERM` et n'emploie `SIGKILL` qu'au terme du délai de grâce : la seule fenêtre pour finir proprement est celle-là.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Conséquence de conception : ce qui ne doit pas être perdu doit être écrit au fil de l'eau, pas gardé en mémoire pour être sauvegardé à l'arrêt. Aucune garantie de sortie propre n'existe, ni ici ni ailleurs.",
        },
      ],
      tags: ['processus'],
    },
  ],
};
