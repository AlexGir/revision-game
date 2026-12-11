import type { Chapter } from '../../types';

/**
 * Développement assisté par IA : ce que fait réellement le modèle.
 *
 * Les questions portent sur des propriétés vérifiables du fonctionnement,
 * pas sur des produits ni sur les capacités d'un modèle en particulier :
 * celles-ci changent tous les trimestres, les propriétés non.
 */
export const fundamentals: Chapter = {
  id: 'fundamentals',
  name: 'Ce que fait le modèle',
  description: 'Contexte, variabilité, erreurs plausibles, instructions, date de coupure.',
  questions: [
    {
      id: 'ai.fundamentals.001',
      concept: 'ai.context',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "De quoi un modèle se souvient-il d'une requête à la suivante ?",
      choices: [
        {
          id: 'a',
          text: "De rien : chaque requête est traitée seule, et l'historique de la conversation est renvoyé en entier à chaque fois",
        },
        { id: 'b', text: "De tout l'échange, conservé côté modèle entre les requêtes" },
        { id: 'c', text: 'Du dernier message uniquement' },
        { id: 'd', text: "D'un résumé automatique produit après chaque réponse" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le modèle est sans état. L'impression de mémoire vient de l'outil, qui renvoie la conversation entière à chaque tour. Ce qui n'est pas dans la requête n'existe pas pour le modèle.",
        },
        {
          type: 'paragraph',
          text: "Deux conséquences pratiques : le coût et la latence croissent avec la longueur de l'échange, et un fichier lu il y a vingt messages peut avoir disparu du contexte, auquel cas le modèle raisonne sur son souvenir du résumé plutôt que sur le fichier.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est l'argument en faveur d'une conversation par tâche : un fil long dilue le contexte utile au milieu d'échanges sans rapport, et rien ne garantit que le modèle pèse correctement ce qui compte.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.fundamentals.002',
      concept: 'ai.context',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Coller un fichier entier dans une demande est toujours préférable à en coller l'extrait utile.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Le contexte est une ressource bornée, et son contenu est en compétition avec lui-même : mille lignes dont dix comptent noient le signal, allongent la réponse et augmentent le coût.',
        },
        {
          type: 'paragraph',
          text: "La bonne quantité est celle qui permet de vérifier : l'extrait, sa signature, et ce qui l'appelle. Quand la structure du projet compte vraiment, un plan des fichiers vaut mieux que leur contenu.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "L'erreur symétrique existe : donner trop peu, et obtenir une réponse qui invente les conventions du projet. Ce qui manque le plus souvent, c'est le type exact des données manipulées.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.fundamentals.003',
      concept: 'ai.nondeterminism',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'La même demande, posée deux fois, donne-t-elle la même réponse ?',
      choices: [
        {
          id: 'a',
          text: "Pas nécessairement : la génération comporte une part d'aléatoire, et la réduire ne garantit pas une sortie identique",
        },
        { id: 'b', text: 'Oui : à entrée égale, la sortie est toujours identique' },
        { id: 'c', text: 'Non, jamais : chaque réponse est entièrement différente' },
        { id: 'd', text: 'Oui, à condition que la demande soit assez précise' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le modèle produit une distribution de suites possibles, dans laquelle un jeton est tiré. Baisser la température concentre le tirage sur le plus probable, mais l'identité bit à bit n'est pas garantie pour autant.",
        },
        {
          type: 'paragraph',
          text: "C'est une propriété à intégrer, pas un défaut à contourner : elle interdit de traiter une sortie de modèle comme le résultat d'une fonction pure, donc de la mettre en cache ou de la comparer comme telle dans un test.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Pour tester un code qui appelle un modèle, on teste ce qui est déterministe : le contrat de sortie, la validation du format, le comportement en cas d'erreur. Pas le texte produit.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.fundamentals.004',
      concept: 'ai.nondeterminism',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Un résultat obtenu une fois prouve que la demande était bien formulée.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Un tirage réussi ne dit rien de la fiabilité de la formulation : la même demande peut échouer la fois suivante. Inversement, un échec unique ne condamne pas la formulation.',
        },
        {
          type: 'paragraph',
          text: "C'est ce qui rend la mise au point d'une invite trompeuse : on croit avoir amélioré la demande alors qu'on a seulement obtenu un meilleur tirage. Juger demande plusieurs essais, et des critères fixés à l'avance.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Dès qu'une invite part en production, la seule approche sérieuse est un jeu de cas avec un résultat attendu, rejoué à chaque modification. C'est de l'évaluation, pas du test unitaire.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.fundamentals.005',
      concept: 'ai.hallucination',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Sur quel type d'erreur faut-il être le plus vigilant ?",
      choices: [
        {
          id: 'a',
          text: "Une affirmation précise, plausible et fausse : un nom d'option, une signature, un comportement par défaut",
        },
        { id: 'b', text: 'Une erreur de syntaxe, qui passe souvent inaperçue' },
        { id: 'c', text: 'Un refus de répondre' },
        { id: 'd', text: 'Une réponse trop longue' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une erreur de syntaxe est signalée par le compilateur en une seconde. Le danger est l'inverse : une réponse bien formée, cohérente avec le reste, et inexacte sur un détail que rien ne vérifie automatiquement.",
        },
        {
          type: 'paragraph',
          text: "La formulation ne porte aucun indice : le modèle écrit de la même façon ce qu'il sait et ce qu'il complète. L'assurance du ton n'est pas un signal de fiabilité.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "D'où une règle simple : toute affirmation vérifiable l'est. Exécuter le code, lire le type, ouvrir la documentation. Le coût est de quelques secondes, l'économie se compte parfois en heures.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.fundamentals.006',
      concept: 'ai.hallucination',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Un paquet suggéré dans une réponse existe forcément.',
      context: [
        {
          type: 'code',
          language: 'bash',
          code: 'pnpm add react-use-debounce-hook',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Un nom de paquet plausible s'invente comme le reste : on obtient un nom qui ressemble à ce qui existe, parfois à une lettre près d'un paquet réel.",
        },
        {
          type: 'paragraph',
          text: "Le risque dépasse l'erreur d'installation. Des noms inventés et fréquemment suggérés finissent par être enregistrés par des tiers pour y placer du code hostile : l'installation réussit, et c'est le problème.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "La vérification tient en un coup d'œil : la page du paquet, sa date de publication, son nombre de téléchargements, son dépôt. Pour une dépendance de production, cela n'a rien d'excessif.",
        },
      ],
      tags: ['ia', 'sécurité'],
    },
    {
      id: 'ai.fundamentals.007',
      concept: 'ai.instructions',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Comment faire respecter durablement une convention de projet ?',
      choices: [
        {
          id: 'a',
          text: "En l'écrivant dans un fichier d'instructions du dépôt, pour qu'elle soit présente à chaque échange sans être répétée",
        },
        { id: 'b', text: 'En la rappelant dans chaque demande' },
        { id: 'c', text: 'En corrigeant le code produit après coup' },
        { id: 'd', text: 'En espérant que le modèle la déduise du code existant' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une convention rappelée à la main est oubliée dès qu'on oublie de la rappeler. Écrite dans un fichier d'instructions lu à chaque session, elle fait partie du contexte par défaut.",
        },
        {
          type: 'paragraph',
          text: "Les règles qui tiennent sont celles qu'on peut vérifier : « pas de dépendance nouvelle sans justification » est applicable, « écris du beau code » ne l'est pas. Et une règle qui compte vraiment mérite en plus un test ou une règle de lint.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Un fichier d'instructions trop long se dilue aussi. Y mettre les décisions non devinables depuis le code, et laisser le code porter le reste.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.fundamentals.008',
      concept: 'ai.instructions',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Deux instructions contradictoires sont arbitrées de façon prévisible.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Rien ne garantit laquelle l'emporte. Une règle de projet qui dit « pas de commentaire superflu » et une demande qui dit « commente chaque ligne » se résolvent au cas par cas, parfois différemment d'une fois sur l'autre.",
        },
        {
          type: 'paragraph',
          text: "La parade n'est pas d'empiler les insistances mais de retirer la contradiction : quand une règle générale doit souffrir une exception, c'est l'exception qu'il faut écrire, avec sa portée.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Les contradictions s'accumulent discrètement dans un fichier d'instructions qu'on n'édite que par ajout. Le relire en entier de temps en temps est le seul moyen de les voir.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.fundamentals.009',
      concept: 'ai.cutoff',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Que se passe-t-il si on interroge un modèle sur une version sortie après son entraînement ?',
      choices: [
        {
          id: 'a',
          text: "Il répond souvent avec assurance d'après la version qu'il connaît, sans signaler que la réponse peut être périmée",
        },
        { id: 'b', text: "Il refuse de répondre, faute d'information" },
        { id: 'c', text: 'Il consulte automatiquement la documentation à jour' },
        { id: 'd', text: 'Il indique systématiquement sa date de coupure' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le modèle ne sait pas ce qu'il ne sait pas. Interrogé sur une version postérieure à ses données, il répond d'après la précédente, et la réponse est d'autant plus trompeuse qu'elle était juste un an plus tôt.",
        },
        {
          type: 'paragraph',
          text: "Les sujets les plus exposés sont les comportements par défaut : la mise en cache d'un appel réseau, le nom d'une option renommée, une méthode retirée. Exactement ce qui change d'une version majeure à l'autre.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Deux habitudes réduisent beaucoup le risque : nommer la version dans la question, et donner à lire la page de documentation ou les notes de version quand la réponse en dépend.',
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.fundamentals.010',
      concept: 'ai.cutoff',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Un accès à la documentation supprime le problème de la date de coupure.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Il le réduit, il ne le supprime pas : encore faut-il que la bonne page soit effectivement consultée, et que ce qu'elle dit l'emporte sur ce que le modèle croit savoir. Les deux peuvent se mélanger dans une même réponse.",
        },
        {
          type: 'paragraph',
          text: "La vérification reste donc du côté de celui qui demande, et elle est plus facile qu'il n'y paraît : le code se lance, les types se lisent, le comportement se mesure. C'est ce qui distingue une réponse plausible d'une réponse vérifiée.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'La version installée, elle, ne se discute pas : le fichier de verrouillage des dépendances tranche en une commande.',
        },
      ],
      tags: ['ia'],
    },
  ],
};
