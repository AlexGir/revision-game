import type { Chapter } from '../../types';

/** Rendu web : ce que le choix coûte à celui qui ouvre la page. */
export const delivery: Chapter = {
  id: 'delivery',
  name: 'Ce que le choix coûte',
  description: 'Métriques, indexation, poids du bundle, caches, cascades de requêtes.',
  questions: [
    {
      id: 'render.delivery.001',
      concept: 'render.metrics',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Que mesure le LCP ?',
      choices: [
        {
          id: 'a',
          text: "Le moment où le plus grand élément visible de la fenêtre a fini de s'afficher",
        },
        { id: 'b', text: 'Le temps total de chargement de la page' },
        { id: 'c', text: 'Le délai avant la première réponse du serveur' },
        { id: 'd', text: 'Le temps avant que la page devienne interactive' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le LCP approxime le moment où l'utilisateur estime que « la page est là » : généralement une image de couverture, un titre ou un gros bloc de texte. Ce n'est ni le chargement complet, ni l'interactivité.",
        },
        {
          type: 'table',
          headers: ['Métrique', "Ce qu'elle mesure"],
          rows: [
            ['LCP', 'affichage du plus grand élément visible'],
            ['CLS', "décalages de mise en page non provoqués par l'utilisateur"],
            ['INP', 'délai de réponse aux interactions'],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le levier le plus efficace sur le LCP est rarement le JavaScript : c'est l'image de couverture, sa taille, son format et le fait qu'elle soit découverte tôt dans le HTML.",
        },
      ],
      tags: ['performance'],
    },
    {
      id: 'render.delivery.002',
      concept: 'render.metrics',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Déclarer les dimensions des images améliore le CLS.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Sans dimensions, le navigateur réserve une hauteur nulle, puis pousse tout le contenu vers le bas quand l'image arrive. Déclarer la largeur et la hauteur, ou un rapport d'aspect, lui permet de garder la place dès le premier rendu.",
        },
        {
          type: 'paragraph',
          text: 'Les autres causes fréquentes sont du même ordre : une police de substitution aux métriques différentes, une bannière insérée en haut de page, un bloc de publicité ou de consentement qui apparaît après coup.',
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Un décalage ne gêne pas seulement l'œil : il fait rater une cible. Le cas le plus pénible est le bouton qui se déplace juste avant le clic, qui atterrit alors ailleurs.",
        },
      ],
      tags: ['performance'],
    },
    {
      id: 'render.delivery.003',
      concept: 'render.seo',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Un contenu chargé uniquement côté client après le premier rendu est-il indexable ?',
      choices: [
        {
          id: 'a',
          text: "Il peut l'être, mais plus tard et sans garantie : le rendu du JavaScript par le moteur est une seconde étape, limitée en budget",
        },
        { id: 'b', text: "Non, jamais : les moteurs n'exécutent pas le JavaScript" },
        { id: 'c', text: 'Oui, exactement comme du HTML servi directement' },
        { id: 'd', text: "Oui, à condition d'ajouter une balise méta dédiée" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Les principaux moteurs savent exécuter le JavaScript, mais le font dans une file séparée, avec un budget par site. Un contenu qui n'apparaît qu'après l'exécution peut donc être indexé avec du retard, partiellement, ou pas du tout si le rendu échoue.",
        },
        {
          type: 'paragraph',
          text: 'Pour une page dont la visibilité compte, la règle est simple : ce qui doit être indexé doit se trouver dans le HTML de la réponse, et les métadonnées avec.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La vérification tient en une commande : `curl` sur l'adresse, et chercher le texte attendu. Si `curl` ne le voit pas, il faut au moins savoir pourquoi.",
        },
      ],
      tags: ['référencement'],
    },
    {
      id: 'render.delivery.004',
      concept: 'render.seo',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Des métadonnées de partage posées par du JavaScript côté client apparaissent dans l'aperçu d'un lien partagé sur un réseau social.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Les robots qui construisent un aperçu de lien lisent le HTML brut et n'exécutent pas le JavaScript. Un titre ou une image de partage posés après coup par le client n'existent pas pour eux : l'aperçu retombe sur ce que contient la réponse initiale.",
        },
        {
          type: 'paragraph',
          text: "Les métadonnées de partage doivent donc être rendues côté serveur, avec des URL **absolues** : un chemin relatif ne se résout pas chez le robot, et l'aperçu part sans image.",
        },
      ],
      tags: ['référencement'],
    },
    {
      id: 'render.delivery.005',
      concept: 'render.bundle',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Quel est le meilleur moyen de ne pas envoyer une grosse dépendance à tous les visiteurs ?',
      context: [
        {
          type: 'code',
          language: 'tsx',
          code: "import { EditeurRiche } from 'editeur-lourd'; // 300 ko, utilisé par un bouton rarement cliqué",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Un import dynamique, pour que le code ne parte qu'au moment où le composant est réellement affiché",
        },
        { id: 'b', text: "Déplacer l'import en bas du fichier" },
        { id: 'c', text: 'Mettre la dépendance en `devDependencies`' },
        { id: 'd', text: 'Ajouter `defer` sur la balise de script' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un import statique est résolu à la construction : la dépendance entre dans le bundle de la page, qu'on s'en serve ou non. Un import dynamique crée un morceau à part, téléchargé à la demande.",
        },
        {
          type: 'code',
          language: 'tsx',
          code: "const EditeurRiche = dynamic(() => import('editeur-lourd'), {\n  loading: () => <Squelette />,\n});",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "À ne pas appliquer partout : chaque découpage ajoute un aller-retour réseau au moment où l'utilisateur agit. On découpe ce qui est lourd et rare, pas ce qui est petit et fréquent.",
        },
      ],
      tags: ['performance'],
    },
    {
      id: 'render.delivery.006',
      concept: 'render.bundle',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Une donnée passée en propriété à un composant client part dans la réponse HTML.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: 'Les propriétés qui traversent la frontière sont sérialisées et transmises avec la page, pour que le client puisse refaire le même rendu. Elles sont donc visibles dans la source, et elles pèsent.',
        },
        {
          type: 'paragraph',
          text: "Deux conséquences : ne jamais passer un objet entier venu de la base quand trois champs suffisent, et surtout ne jamais y laisser un champ sensible sous prétexte qu'il n'est pas affiché.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Le cas classique est l'utilisateur complet passé à un composant d'avatar : le jeton, l'adresse et le hachage du mot de passe partent dans le HTML de chaque page.",
        },
      ],
      tags: ['rendu', 'sécurité'],
    },
    {
      id: 'render.delivery.007',
      concept: 'render.caching',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Pourquoi peut-on mettre en cache un an un fichier de script, et pas le document HTML ?',
      context: [
        {
          type: 'code',
          language: 'http',
          code: 'GET /_next/static/chunks/main-7d3a8a37.js\nCache-Control: public, max-age=31536000, immutable',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Son nom contient une empreinte du contenu : un changement produit une autre URL, donc le cache n'est jamais périmé",
        },
        { id: 'b', text: 'Parce que les scripts changent moins souvent que le HTML' },
        { id: 'c', text: 'Parce que le navigateur revalide les scripts à chaque visite' },
        { id: 'd', text: 'Parce que le HTML ne peut pas être mis en cache' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "L'empreinte dans le nom fait du fichier un contenu immuable : il ne changera jamais à cette adresse. On peut donc le garder indéfiniment, sans même revalider.",
        },
        {
          type: 'paragraph',
          text: "Le document, lui, garde une adresse stable alors que son contenu change : c'est lui qui pointe vers les nouvelles empreintes. Il doit donc être revalidé, le plus souvent avec un ETag.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est aussi ce qui rend un déploiement sûr : les anciens fichiers restent accessibles pour les pages déjà ouvertes, et les nouveaux arrivent sous d'autres noms.",
        },
      ],
      tags: ['cache', 'http'],
    },
    {
      id: 'render.delivery.008',
      concept: 'render.caching',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Sur Next 15, un appel à `fetch` dans un composant serveur est mis en cache par défaut.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Next 15 a inversé ce comportement : les requêtes `fetch` ne sont plus mises en cache par défaut, pas plus que les gestionnaires de route `GET`. Il faut demander le cache explicitement.',
        },
        {
          type: 'code',
          language: 'typescript',
          code: "await fetch(url, { cache: 'force-cache' });            // cache explicite\nawait fetch(url, { next: { revalidate: 3600 } });      // avec une durée",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "C'est exactement le genre de défaut qui s'inverse d'une version majeure à l'autre : un code migré sans relire les notes de version change de comportement sans qu'une ligne bouge. Vérifier la version avant de répondre, ici comme pour Express 4 et 5.",
        },
      ],
      tags: ['cache'],
    },
    {
      id: 'render.delivery.009',
      concept: 'render.data-fetching',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Que reproche-t-on à ce composant serveur ?',
      context: [
        {
          type: 'code',
          language: 'tsx',
          code: 'export default async function Page() {\n  const utilisateur = await lireUtilisateur();\n  const sujets = await lireSujets();\n  const stats = await lireStatistiques();\n\n  return <Tableau utilisateur={utilisateur} sujets={sujets} stats={stats} />;\n}',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Trois requêtes indépendantes exécutées en série : la page attend la somme des trois durées',
        },
        { id: 'b', text: "Un composant serveur ne devrait pas faire plus d'une requête" },
        { id: 'c', text: 'Les données devraient être chargées côté client' },
        { id: 'd', text: 'Rien : `await` ne bloque pas le rendu' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Chaque `await` attend la fin du précédent alors que rien ne les lie. Trois appels de 200 ms font 600 ms de rendu au lieu de 200.',
        },
        {
          type: 'code',
          language: 'tsx',
          code: 'const [utilisateur, sujets, stats] = await Promise.all([\n  lireUtilisateur(),\n  lireSujets(),\n  lireStatistiques(),\n]);',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Quand une requête dépend vraiment de la précédente, la cascade est inévitable, mais elle devient un bon candidat pour une frontière `Suspense` : le reste de la page part sans l'attendre.",
        },
      ],
      tags: ['performance'],
    },
    {
      id: 'render.delivery.010',
      concept: 'render.data-fetching',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "Charger les données dans un effet après le montage donne le même délai d'affichage que les charger pendant le rendu serveur.",
      context: [
        {
          type: 'code',
          language: 'tsx',
          code: "useEffect(() => {\n  fetch('/api/sujets')\n    .then((r) => r.json())\n    .then(setSujets);\n}, []);",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "C'est le pire des deux mondes pour un premier affichage : il faut d'abord télécharger le HTML, puis le JavaScript, puis l'exécuter, et seulement là commencer la requête de données. Les étapes s'enchaînent au lieu de se recouvrir.",
        },
        {
          type: 'paragraph',
          text: "Chargée pendant le rendu serveur, la donnée voyage dans la même réponse que le HTML : une seule attente, et l'utilisateur voit le contenu réel plutôt qu'un squelette.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "L'effet garde tout son sens pour ce qui suit le premier affichage : une liste qui se rafraîchit, une recherche, une donnée propre au navigateur. C'est le contenu principal qui n'a rien à y faire.",
        },
      ],
      tags: ['performance', 'rendu'],
    },
  ],
};
