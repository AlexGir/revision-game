import type { Chapter } from '../../types';

/** Docker : construire une image, et comprendre ce qu_on y met. */
export const images: Chapter = {
  id: 'images',
  name: 'Construire une image',
  description: 'Couches et cache, instructions, étapes multiples, contexte, images de base.',
  questions: [
    {
      id: 'docker.images.001',
      concept: 'docker.layers',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Pourquoi copier les fichiers de dépendances avant le reste du code ?',
      context: [
        {
          type: 'code',
          language: 'dockerfile',
          code: 'COPY package.json pnpm-lock.yaml ./\nRUN pnpm install --frozen-lockfile\nCOPY . .\nRUN pnpm build',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Pour que la couche d'installation reste en cache tant que les dépendances ne changent pas, même si le code change",
        },
        { id: 'b', text: 'Parce que `pnpm install` échoue si le code source est présent' },
        { id: 'c', text: "Pour réduire la taille finale de l'image" },
        { id: 'd', text: "Pour que l'installation s'exécute en parallèle de la copie" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Chaque instruction produit une couche, et le cache est invalidé dès qu'une entrée change, ainsi que pour toutes les couches suivantes. En copiant d'abord le manifeste, une modification de code ne touche que les couches d'après l'installation.",
        },
        {
          type: 'paragraph',
          text: "Inverser les deux lignes réinstalle toutes les dépendances à chaque changement d'une virgule : c'est la différence entre un build de dix secondes et un build de trois minutes.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "L'ordre général découle de là : du plus stable au plus changeant. Le système, puis les dépendances, puis le code.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.images.002',
      concept: 'docker.layers',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Ce Dockerfile produit une image plus légère.',
      context: [
        {
          type: 'code',
          language: 'dockerfile',
          code: 'RUN apt-get update && apt-get install -y build-essential\nRUN pnpm install\nRUN apt-get remove -y build-essential',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Une couche ne peut rien retirer aux couches précédentes : elle note seulement que des fichiers sont supprimés. Les paquets installés restent dans l'image, et leur poids avec. L'image gagne même une couche.",
        },
        {
          type: 'paragraph',
          text: 'Pour que la suppression compte, elle doit avoir lieu dans la même instruction `RUN`, ou mieux, dans une étape de construction séparée dont on ne copie que le résultat.',
        },
        {
          type: 'code',
          language: 'dockerfile',
          code: 'RUN apt-get update \\\n && apt-get install -y --no-install-recommends build-essential \\\n && pnpm install \\\n && apt-get purge -y build-essential \\\n && rm -rf /var/lib/apt/lists/*',
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.images.003',
      concept: 'docker.dockerfile',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quelle est la différence entre `COPY` et `ADD` ?',
      choices: [
        {
          id: 'a',
          text: '`ADD` sait en plus télécharger une URL et décompresser une archive locale, ce qui le rend moins prévisible',
        },
        { id: 'b', text: '`ADD` conserve les permissions, `COPY` non' },
        { id: 'c', text: '`COPY` ne fonctionne que pour un seul fichier' },
        { id: 'd', text: "Aucune : `ADD` est simplement l'ancien nom" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`COPY` fait une seule chose : copier du contexte vers l'image. `ADD` y ajoute deux comportements implicites, le téléchargement et l'extraction automatique d'archives, qui surprennent quand on ne les attend pas.",
        },
        {
          type: 'paragraph',
          text: 'La règle est donc `COPY` par défaut, et `ADD` seulement pour en exploiter une capacité particulière, de préférence commentée.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Télécharger avec `ADD` prive aussi du contrôle d'intégrité : un `RUN curl` suivi d'une vérification de somme est plus verbeux, et vérifiable.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.images.004',
      concept: 'docker.dockerfile',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Cette image tourne avec les privilèges du compte administrateur.',
      context: [
        {
          type: 'code',
          language: 'dockerfile',
          code: 'FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nCMD ["node", "server.js"]',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Sans instruction `USER`, le processus démarre en tant que `root` dans le conteneur. Ce n'est pas le `root` de la machine, mais c'est une surface d'attaque gratuite : une faille d'exécution de code devient un accès complet au conteneur.",
        },
        {
          type: 'code',
          language: 'dockerfile',
          code: 'RUN addgroup -S app && adduser -S app -G app\nUSER app\nCMD ["node", "server.js"]',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Les images officielles Node fournissent déjà un utilisateur `node` : `USER node` suffit souvent, à condition que les fichiers copiés lui soient lisibles.',
        },
      ],
      tags: ['docker', 'sécurité'],
    },
    {
      id: 'docker.images.005',
      concept: 'docker.multi-stage',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Que contient l'image finale de ce Dockerfile ?",
      context: [
        {
          type: 'code',
          language: 'dockerfile',
          code: 'FROM node:22-alpine AS builder\nWORKDIR /app\nCOPY . .\nRUN pnpm install && pnpm build\n\nFROM node:22-alpine\nWORKDIR /app\nCOPY --from=builder /app/.next/standalone ./\nCMD ["node", "server.js"]',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Seulement la seconde étape : l'image de base et ce qui a été copié depuis la première",
        },
        { id: 'b', text: 'Les deux étapes, la seconde étant posée sur la première' },
        { id: 'c', text: 'La première étape uniquement, la seconde servant au démarrage' },
        { id: 'd', text: 'Les deux étapes, mais sans les dépendances de développement' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Chaque `FROM` ouvre une étape indépendante. Seule la dernière devient l'image publiée ; les précédentes ne servent qu'à produire des fichiers que l'on va chercher avec `COPY --from`.",
        },
        {
          type: 'paragraph',
          text: "C'est le moyen le plus efficace de réduire une image : la chaîne de compilation, les dépendances de développement et les sources restent dans l'étape de construction, qui n'est jamais livrée.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Pour Next, la sortie `standalone` pousse cette logique plus loin : elle rassemble le serveur et les seules dépendances utiles, ce qui évite d'embarquer l'intégralité de `node_modules`.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.images.006',
      concept: 'docker.multi-stage',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Une étape de construction peut servir à lancer les tests pendant le build.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Rien n'empêche une étape de faire tourner le lint ou les tests : elle échoue, donc le build échoue. On peut aussi déclarer une étape dédiée et la cibler explicitement, sans la faire entrer dans l'image finale.",
        },
        {
          type: 'code',
          language: 'bash',
          code: "docker build --target test .   # construit jusqu'à l'étape nommée test",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "C'est séduisant et rarement le bon choix en intégration continue : les tests perdent leur rapport de sortie, leur parallélisme et leurs artefacts. Mieux vaut les lancer comme une étape de la CI, et garder le Dockerfile à son métier.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.images.007',
      concept: 'docker.context',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'À quoi sert `.dockerignore` ?',
      choices: [
        {
          id: 'a',
          text: "À exclure des fichiers du contexte envoyé au moteur, ce qui accélère le build et évite d'embarquer des fichiers indésirables",
        },
        { id: 'b', text: 'À empêcher `COPY` de copier certains fichiers seulement' },
        { id: 'c', text: 'À exclure des fichiers du dépôt Git' },
        { id: 'd', text: 'À ignorer des couches lors de la publication' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Avant de construire, tout le dossier est transmis au moteur. Sans exclusions, cela comprend `node_modules`, `.next`, `.git` et les fichiers locaux : des secondes perdues à chaque build, et un `COPY . .` qui ramène tout dans l'image.",
        },
        {
          type: 'paragraph',
          text: "Le risque n'est pas que du temps : un `.env` présent dans le dossier entre dans l'image, et y reste visible pour quiconque la récupère.",
        },
        {
          type: 'code',
          language: 'text',
          code: 'node_modules\n.next\n.git\n.env*\n**/*.test.ts',
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.images.008',
      concept: 'docker.context',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Un argument de build est un bon moyen de passer un jeton privé.',
      context: [
        {
          type: 'code',
          language: 'dockerfile',
          code: 'ARG NPM_TOKEN\nRUN echo "//registry.npmjs.org/:_authToken=${NPM_TOKEN}" > .npmrc \\\n && pnpm install',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Les arguments de build et les commandes exécutées restent dans l'historique de l'image : `docker history` les affiche. Le fichier écrit subsiste de surcroît dans sa couche, même supprimé plus tard.",
        },
        {
          type: 'paragraph',
          text: "Le mécanisme prévu pour cela monte le secret le temps d'une instruction, sans jamais l'écrire dans une couche.",
        },
        {
          type: 'code',
          language: 'dockerfile',
          code: 'RUN --mount=type=secret,id=npm_token \\\n  NPM_TOKEN=$(cat /run/secrets/npm_token) pnpm install',
        },
      ],
      tags: ['docker', 'sécurité'],
    },
    {
      id: 'docker.images.009',
      concept: 'docker.base-images',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Quel risque y a-t-il à passer une image Node de `slim` à `alpine` ?',
      choices: [
        {
          id: 'a',
          text: 'Alpine repose sur une autre bibliothèque C : un module natif compilé pour la glibc ne fonctionnera pas tel quel',
        },
        { id: 'b', text: 'Alpine ne permet pas de lancer Node en production' },
        { id: 'c', text: 'Alpine ne supporte pas les volumes' },
        { id: 'd', text: 'Aucun : les deux images sont interchangeables' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Alpine utilise musl là où Debian utilise la glibc. La plupart des projets ne s'en aperçoivent pas, mais un paquet qui livre un binaire précompilé ou qui dépend d'une particularité de la glibc échoue, parfois seulement à l'exécution.",
        },
        {
          type: 'table',
          headers: ['Image', 'Taille indicative', 'Remarque'],
          rows: [
            ['`node:22`', 'la plus lourde', 'outils complets'],
            ['`node:22-slim`', 'intermédiaire', "glibc, peu d'outils"],
            ['`node:22-alpine`', 'la plus légère', 'musl, surprises natives'],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Les écarts de résolution DNS et de fuseaux horaires sont l'autre source de surprises. Quand l'image n'est pas la contrainte principale, `slim` est le compromis tranquille.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.images.010',
      concept: 'docker.base-images',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "L'étiquette `latest` désigne la dernière version publiée d'une image.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`latest` n'est qu'une étiquette comme une autre, celle utilisée par défaut quand on n'en précise pas. Rien n'oblige un éditeur à la faire pointer vers la version la plus récente, et elle change sans avertissement.",
        },
        {
          type: 'paragraph',
          text: "Deux builds du même Dockerfile à deux semaines d'écart peuvent donc produire des images différentes. Pour un déploiement reproductible, on épingle une version, et pour une garantie forte, l'empreinte du manifeste.",
        },
        {
          type: 'code',
          language: 'dockerfile',
          code: 'FROM node:22.11-alpine                    # version épinglée\nFROM node:22.11-alpine@sha256:4f8e…       # empreinte exacte',
        },
      ],
      tags: ['docker'],
    },
  ],
};
