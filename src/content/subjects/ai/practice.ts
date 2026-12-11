import type { Chapter } from '../../types';

/** Développement assisté par IA : la pratique, et ses garde-fous. */
export const practice: Chapter = {
  id: 'practice',
  name: 'La pratique',
  description: 'Relire le code produit, tests, périmètre, secrets et licences, où est le gain.',
  questions: [
    {
      id: 'ai.practice.001',
      concept: 'ai.review',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Que vaut un code généré qui compile et dont les tests passent ?',
      choices: [
        {
          id: 'a',
          text: "Une bonne indication, pas une garantie : il reste à vérifier qu'il résout le bon problème, et que les tests couvrent ce qui compte",
        },
        {
          id: 'b',
          text: 'Une garantie suffisante : la compilation et les tests sont les critères',
        },
        { id: 'c', text: 'Rien : seule une relecture ligne à ligne a une valeur' },
        { id: 'd', text: "Une garantie, si le code a été produit à partir d'une demande précise" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "La compilation vérifie la forme, les tests vérifient ce qu'ils vérifient. Ni l'une ni les autres ne disent si l'intention était la bonne, si un cas limite a été écarté, ou si une règle du projet a été contournée.",
        },
        {
          type: 'paragraph',
          text: "La relecture utile n'est pas ligne à ligne : elle porte sur les frontières. Les entrées non vérifiées, les erreurs avalées, les cas limites, et ce que le code fait de plus que ce qui était demandé.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Le piège propre à ce mode de travail est le volume : cent lignes arrivent d'un coup, et la tentation est de juger l'ensemble plutôt que de lire. Un petit changement est relisible, un gros ne l'est pas.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.practice.002',
      concept: 'ai.review',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Il est raisonnable de valider un code que l'on ne saurait pas écrire soi-même.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Valider, c'est en devenir responsable : c'est à soi qu'on demandera de le corriger en production, à minuit, sans la conversation d'origine. Un code qu'on ne comprend pas est une dette qu'on ne sait pas chiffrer.",
        },
        {
          type: 'paragraph',
          text: "Ce n'est pas un argument contre l'usage, mais une condition : s'il faut d'abord apprendre la notion, le bon réflexe est de la faire expliquer et de vérifier l'explication, pas de la fusionner en l'état.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le test honnête est de pouvoir dire pourquoi chaque partie est là, et ce qui casse si on la retire. C'est aussi la question que posera la relecture d'un collègue.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.practice.003',
      concept: 'ai.tests',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Pourquoi un test écrit d'après le code généré a-t-il peu de valeur ?",
      choices: [
        {
          id: 'a',
          text: "Il décrit ce que le code fait, pas ce qu'il devrait faire : une erreur de logique est reprise telle quelle dans le test",
        },
        { id: 'b', text: 'Parce que les tests générés sont syntaxiquement moins fiables' },
        { id: 'c', text: "Parce qu'un test doit toujours être écrit avant le code" },
        { id: 'd', text: "Parce qu'il couvre trop de cas" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un test tiré de l'implémentation est un miroir : si la fonction arrondit dans le mauvais sens, le test attendra le mauvais arrondi. Il passera, et il protégera le bug contre toute correction.",
        },
        {
          type: 'paragraph',
          text: "Le test doit venir de la spécification : les cas à couvrir, les valeurs attendues et les cas limites sont décidés avant de regarder le code, et c'est le seul moment où l'on peut encore constater un désaccord.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Un moyen simple de garder cette discipline : donner les cas et les résultats attendus dans la demande, et vérifier que les tests produits portent bien sur eux.',
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.practice.004',
      concept: 'ai.tests',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Un test qui passe du premier coup mérite une vérification.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Un test qui n'a jamais échoué n'a rien prouvé. Le faire échouer volontairement, en cassant le code ou en modifiant la valeur attendue, est le seul moyen de savoir qu'il mesure quelque chose.",
        },
        {
          type: 'paragraph',
          text: 'Les faux positifs sont faciles à produire : une assertion sur une valeur qui serait vraie de toute façon, une attente oubliée dans un test asynchrone, une maquette qui renvoie exactement ce que le test vérifie.',
        },
        {
          type: 'code',
          language: 'typescript',
          code: "it('refuse une réponse vide', () => {\n  expect(valider('')).toBeDefined(); // vrai quoi qu'il arrive : ne teste rien\n});",
        },
      ],
      tags: ['ia', 'tests'],
    },
    {
      id: 'ai.practice.005',
      concept: 'ai.scope',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quelle demande donne le résultat le plus facile à relire ?',
      choices: [
        {
          id: 'a',
          text: "« Ajoute la validation de l'adresse courriel dans ce formulaire, sans toucher au reste »",
        },
        { id: 'b', text: '« Améliore ce formulaire »' },
        { id: 'c', text: '« Refactorise le dossier des composants »' },
        { id: 'd', text: '« Rends ce code plus propre et plus moderne »' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une demande bornée produit un changement borné, donc relisible. Une demande vague produit des modifications que personne n'a demandées, au milieu desquelles la vraie se perd.",
        },
        {
          type: 'paragraph',
          text: "Le périmètre explicite a un second effet : il rend le désaccord visible. Si la réponse touche à autre chose, c'est immédiatement un signal, et pas une découverte trois jours plus tard.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Quand un vrai nettoyage est nécessaire, il mérite sa propre demande et son propre changement. Mélanger un comportement nouveau et une réécriture rend la relecture et le retour arrière impossibles.',
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.practice.006',
      concept: 'ai.scope',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Demander un plan avant le code est une perte de temps quand la tâche est claire.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "C'est au contraire le moment le moins coûteux pour constater un malentendu : corriger une ligne de plan prend dix secondes, corriger deux cents lignes de code en prend bien plus, et laisse souvent des traces.",
        },
        {
          type: 'paragraph',
          text: "La tâche « claire » est aussi celle où l'on est le plus confiant, donc le moins vigilant. Un plan en trois lignes révèle vite une hypothèse fausse sur l'architecture ou sur l'endroit du changement.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le rapport s'inverse pour les très petites tâches : un renommage ou une correction d'une ligne n'a pas besoin de plan. Le seuil utile est la première décision non évidente.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.practice.007',
      concept: 'ai.secrets',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Un fichier de configuration contient une clé d'API. Que faire avant de le partager dans une demande ?",
      choices: [
        {
          id: 'a',
          text: 'Retirer la valeur : une clé envoyée doit être considérée comme divulguée, donc à remplacer',
        },
        { id: 'b', text: 'Rien, si la conversation est privée' },
        { id: 'c', text: 'Remplacer quelques caractères par des points' },
        { id: 'd', text: 'Préciser dans la demande de ne pas retenir la clé' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une valeur transmise sort de la machine. La seule hypothèse prudente est qu'elle est divulguée : on la retire de la demande, et si elle est déjà partie, on la fait tourner.",
        },
        {
          type: 'paragraph',
          text: 'Une consigne de ne pas la retenir ne protège rien : elle ne porte que sur le comportement du modèle, pas sur la transmission. Et un masquage partiel laisse souvent de quoi deviner.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La même prudence vaut pour les données personnelles : un extrait de base avec de vrais courriels n'a pas à voyager. Des données d'exemple répondent à la même question.",
        },
      ],
      tags: ['ia', 'sécurité'],
    },
    {
      id: 'ai.practice.008',
      concept: 'ai.secrets',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Un `.gitignore` bien tenu suffit à protéger les secrets d'un projet.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Il empêche un fichier d'entrer dans l'historique Git, et c'est tout. Il n'empêche ni de le coller dans une conversation, ni de l'embarquer dans une image Docker, ni de l'exposer par une variable d'environnement inspectable.",
        },
        {
          type: 'paragraph',
          text: "Les secrets fuient surtout par les chemins qu'on n'a pas en tête : un fichier joint, une capture d'écran, un journal d'erreurs qui déverse l'environnement, un dossier envoyé comme contexte de build.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La seule mesure qui vaille à la fin est la rotation : une clé qu'on peut remplacer en deux minutes transforme une fuite en incident mineur.",
        },
      ],
      tags: ['ia', 'sécurité'],
    },
    {
      id: 'ai.practice.009',
      concept: 'ai.leverage',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Sur quelle tâche le gain est-il le plus net ?',
      choices: [
        {
          id: 'a',
          text: "Une tâche dont la forme est connue et le résultat vérifiable : échafaudage, migration mécanique, découverte d'une API nouvelle",
        },
        { id: 'b', text: "Un arbitrage d'architecture entre deux approches" },
        { id: 'c', text: 'Un bug qui ne se reproduit que sur un environnement précis' },
        { id: 'd', text: 'Une décision de produit entre deux parcours utilisateur' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le gain est maximal quand la réponse est vérifiable tout de suite et que la difficulté est dans le volume, pas dans le jugement. Produire vingt cas de test, transposer un motif connu, lire une bibliothèque qu'on ne connaît pas.",
        },
        {
          type: 'paragraph',
          text: "Il est faible quand les contraintes sont implicites : un arbitrage d'architecture dépend de l'équipe, de l'historique et de ce qu'on compte faire dans six mois, qui ne sont pas dans le contexte. Et un bug d'environnement demande d'observer, ce qu'un modèle ne fait pas à notre place.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Reformulé en une question : la réponse est-elle vérifiable en quelques minutes ? Si oui, l'essai coûte peu. Si non, c'est une décision, et elle reste à prendre soi-même.",
        },
      ],
      tags: ['ia'],
    },
    {
      id: 'ai.practice.010',
      concept: 'ai.leverage',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'La productivité ressentie est un bon indicateur du gain réel.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Écrire du code vite est la partie visible ; relire, corriger, et maintenir ce qu'on a accepté trop vite ne se ressent pas sur le moment. Le sentiment de vitesse se mesure sur la production, le gain sur le cycle entier.",
        },
        {
          type: 'paragraph',
          text: "Les indicateurs honnêtes sont ceux qu'on tient déjà : le temps avant la mise en ligne, le nombre d'allers-retours en relecture, les corrections d'urgence, la part du temps passée à comprendre son propre code.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est aussi vrai dans l'autre sens : une tâche fastidieuse déléguée libère de l'attention pour celles qui demandent du jugement. Ce gain existe, et il ne se lit pas dans le nombre de lignes.",
        },
      ],
      tags: ['ia'],
    },
  ],
};
