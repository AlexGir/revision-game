import type { Chapter } from '../../types';

/** Docker : ce qui se passe quand le conteneur tourne. */
export const runtime: Chapter = {
  id: 'runtime',
  name: 'Faire tourner un conteneur',
  description: 'Cycle de vie, volumes, réseau, variables et secrets, signaux.',
  questions: [
    {
      id: 'docker.runtime.001',
      concept: 'docker.containers',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Un fichier écrit dans un conteneur, hors volume : que devient-il ?',
      choices: [
        {
          id: 'a',
          text: 'Il survit à un arrêt et à un redémarrage du conteneur, et disparaît quand le conteneur est supprimé',
        },
        { id: 'b', text: 'Il disparaît dès que le conteneur est arrêté' },
        { id: 'c', text: "Il est écrit dans l'image, et se retrouve au prochain démarrage" },
        { id: 'd', text: 'Il est écrit sur la machine hôte, dans le dossier du projet' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un conteneur ajoute une couche inscriptible par-dessus l'image. Cette couche appartient au conteneur : `docker stop` puis `docker start` la retrouvent intacte, `docker rm` la détruit.",
        },
        {
          type: 'paragraph',
          text: "L'image, elle, n'est jamais modifiée : c'est ce qui permet de lancer dix conteneurs identiques à partir d'une seule image.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: 'La confusion coûte cher avec Compose : `docker compose up` recrée les conteneurs quand la définition change, donc supprime la couche inscriptible. Une base de données sans volume perd tout à la première modification du fichier Compose.',
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.runtime.002',
      concept: 'docker.containers',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Un conteneur dont le processus principal se termine reste en vie.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Le conteneur existe pour son processus numéro 1 : quand celui-ci rend la main, le conteneur s'arrête, avec le code de sortie du processus. Il n'y a pas de machine qui continue de tourner derrière.",
        },
        {
          type: 'paragraph',
          text: "C'est pourquoi lancer un service en arrière-plan dans le `CMD` arrête le conteneur aussitôt : il faut que la commande reste au premier plan.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Un conteneur qui s'arrête tout de suite se diagnostique avec `docker logs <nom>` : les journaux de la couche survivent à l'arrêt, tant que le conteneur n'est pas supprimé.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.runtime.003',
      concept: 'docker.volumes',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quelle différence entre un volume nommé et un montage de dossier hôte ?',
      context: [
        {
          type: 'code',
          language: 'yaml',
          code: 'volumes:\n  - donnees:/var/lib/postgresql/data   # volume nommé\n  - ./src:/app/src                     # montage du dossier hôte',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Le volume nommé est géré par Docker et indépendant de l'arborescence hôte ; le montage reflète un dossier précis de la machine",
        },
        { id: 'b', text: 'Le volume nommé est en lecture seule' },
        { id: 'c', text: 'Le montage de dossier est plus rapide dans tous les cas' },
        { id: 'd', text: "Le volume nommé disparaît à l'arrêt du conteneur" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un volume nommé vit dans l'espace de Docker : il survit à la suppression des conteneurs, se sauvegarde, et ne dépend pas du chemin du projet. C'est ce qu'il faut pour des données.",
        },
        {
          type: 'paragraph',
          text: "Un montage de dossier hôte sert au développement : le code édité sur la machine est vu immédiatement dans le conteneur. En production il crée un couplage à l'arborescence de la machine, et des surprises de permissions.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "L'astuce connue du développement consiste à monter le code tout en protégeant `node_modules` par un volume dédié, pour que les dépendances installées dans l'image ne soient pas masquées par celles de l'hôte.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.runtime.004',
      concept: 'docker.volumes',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "Monter un dossier hôte sur un chemin du conteneur masque ce que l'image y contenait.",
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Le montage recouvre le point de montage : ce que l'image avait placé là n'est plus visible tant que le montage existe. Les fichiers ne sont pas supprimés, ils sont cachés dessous.",
        },
        {
          type: 'paragraph',
          text: "C'est l'explication du `MODULE_NOT_FOUND` classique en développement : monter le dossier du projet recouvre le `node_modules` installé pendant le build, et le dossier hôte est vide ou contient des binaires pour un autre système.",
        },
        {
          type: 'code',
          language: 'yaml',
          code: "volumes:\n  - .:/app\n  - /app/node_modules   # volume anonyme : préserve celui de l'image",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.runtime.005',
      concept: 'docker.network',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Comment un conteneur en joint un autre sur le même réseau Docker ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const pool = new Pool({ host: 'db', port: 5432 });",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Par le nom du service, résolu par le DNS interne de Docker, sans publier de port sur l'hôte",
        },
        { id: 'b', text: 'Par `localhost`, puisque les conteneurs partagent la pile réseau' },
        { id: 'c', text: "Par l'adresse IP de la machine hôte" },
        { id: 'd', text: 'Uniquement par adresse IP, le nom ne fonctionne pas' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Sur un réseau défini par l'utilisateur, ce que Compose crée par défaut, chaque service est joignable par son nom. Le port n'a pas besoin d'être publié : la publication sert à exposer à l'extérieur, pas aux conteneurs entre eux.",
        },
        {
          type: 'paragraph',
          text: "`localhost` dans un conteneur désigne ce conteneur. C'est l'erreur la plus fréquente quand on vient d'une installation locale : la base de données n'est plus sur la même machine logique.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Ne publier que ce qui doit l'être est aussi une mesure de sécurité : une base jointe uniquement par le réseau interne n'est pas exposée sur l'adresse publique du serveur.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.runtime.006',
      concept: 'docker.network',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: '`EXPOSE 3000` rend le port accessible depuis la machine hôte.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`EXPOSE` est une déclaration d'intention, lisible par les outils et par les humains. Elle n'ouvre rien. Seule la publication, `-p` en ligne de commande ou `ports:` dans Compose, crée la redirection depuis l'hôte.",
        },
        {
          type: 'code',
          language: 'bash',
          code: 'docker run -p 3200:3000 image   # hôte 3200 → conteneur 3000',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Derrière un proxy comme Traefik, on ne publie généralement aucun port applicatif : le proxy joint le conteneur par le réseau interne, et il est le seul à écouter sur 80 et 443.',
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.runtime.007',
      concept: 'docker.env-secrets',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Pourquoi une variable d'environnement n'est-elle pas un bon coffre à secrets ?",
      choices: [
        {
          id: 'a',
          text: 'Elle est lisible par `docker inspect`, par les journaux de plantage et par tout processus du conteneur',
        },
        { id: 'b', text: "Parce qu'elle est limitée en longueur" },
        { id: 'c', text: "Parce qu'elle est perdue au redémarrage" },
        { id: 'd', text: "Parce qu'elle n'est pas lisible depuis Node" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une variable d'environnement n'est pas chiffrée et se lit de partout : l'inspection du conteneur l'affiche, une trace d'erreur qui déverse l'environnement l'expose, et les outils d'observabilité la capturent parfois sans qu'on l'ait demandé.",
        },
        {
          type: 'paragraph',
          text: "C'est tolérable pour un secret de faible valeur et une infrastructure maîtrisée, ce qui est le cas d'un petit serveur personnel. Ce ne l'est plus dès qu'il y a plusieurs intervenants ou un service managé.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "L'alternative accessible est le secret monté en fichier : le processus lit le fichier au démarrage, et le secret n'apparaît ni dans l'environnement ni dans l'image.",
        },
      ],
      tags: ['docker', 'sécurité'],
    },
    {
      id: 'docker.runtime.008',
      concept: 'docker.env-secrets',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Une variable disponible au build l'est aussi à l'exécution.",
      context: [
        {
          type: 'code',
          language: 'dockerfile',
          code: 'ARG API_URL\nRUN pnpm build',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`ARG` ne vit que pendant la construction ; `ENV` entre dans l'image et persiste à l'exécution. Une valeur passée en argument n'est donc pas lisible par le processus démarré, sauf si le build l'a inscrite quelque part.",
        },
        {
          type: 'paragraph',
          text: "Avec Next, la distinction devient visible : une variable `NEXT_PUBLIC_` est figée dans le JavaScript au moment du build, alors qu'une variable lue côté serveur est relue à chaque démarrage. La première exige un rebuild pour changer, la seconde un redémarrage.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Le symptôme classique est une adresse d'API de préproduction qui survit en production : elle a été compilée dans le bundle, et aucune variable d'exécution ne la remplacera.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.runtime.009',
      concept: 'docker.signals',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Pourquoi ce conteneur met-il dix secondes à s'arrêter ?",
      context: [
        {
          type: 'code',
          language: 'dockerfile',
          code: 'CMD node server.js',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'La forme sans crochets passe par un shell, qui reçoit le signal sans le transmettre à Node : Docker finit par tuer le conteneur',
        },
        { id: 'b', text: "Node ignore toujours les signaux d'arrêt" },
        { id: 'c', text: 'Le délai de dix secondes est imposé et ne peut pas être évité' },
        { id: 'd', text: "Parce que les journaux doivent être vidés avant l'arrêt" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Écrite ainsi, la commande est exécutée par `/bin/sh -c`, qui devient le processus numéro 1. Le `SIGTERM` lui est adressé, il ne le relaie pas, et Node ne le voit jamais. Après le délai de grâce, Docker envoie un `SIGKILL`.',
        },
        {
          type: 'code',
          language: 'dockerfile',
          code: 'CMD ["node", "server.js"]   # forme exec : Node est le processus 1 et reçoit SIGTERM',
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "L'effet n'est pas seulement une lenteur : un arrêt brutal coupe les requêtes en cours et empêche toute fermeture propre des connexions. À chaque déploiement.",
        },
      ],
      tags: ['docker'],
    },
    {
      id: 'docker.runtime.010',
      concept: 'docker.signals',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Recevoir `SIGTERM` suffit à ce qu'un serveur Node s'arrête proprement.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Recevoir le signal est nécessaire, pas suffisant : il faut encore l'écouter et fermer ce qui doit l'être. Sans gestionnaire, le processus s'arrête immédiatement, requêtes en vol comprises.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "process.on('SIGTERM', () => {\n  serveur.close(() => {\n    pool.end().then(() => process.exit(0));\n  });\n});",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Un arrêt propre a besoin d'une borne : si les connexions ne se ferment pas, un minuteur doit forcer la sortie, sinon le conteneur reste bloqué jusqu'au `SIGKILL` et le déploiement traîne.",
        },
      ],
      tags: ['docker'],
    },
  ],
};
