import type { Chapter } from '../../types';

/**
 * Rendu web : où le HTML est fabriqué.
 *
 * Les questions qui dépendent du framework nomment leur version : le rendu
 * est le domaine où les comportements par défaut changent le plus vite.
 */
export const pipeline: Chapter = {
  id: 'pipeline',
  name: 'Où le HTML est fabriqué',
  description: 'Client ou serveur, pré-génération, hydratation, streaming, composants serveur.',
  questions: [
    {
      id: 'render.pipeline.001',
      concept: 'render.csr-ssr',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: "Que reçoit le navigateur d'une application rendue uniquement côté client ?",
      choices: [
        {
          id: 'a',
          text: "Un HTML quasi vide et un script : le contenu n'apparaît qu'une fois le JavaScript téléchargé et exécuté",
        },
        { id: 'b', text: 'Le HTML complet, que le JavaScript vient ensuite rendre interactif' },
        { id: 'c', text: 'Un HTML partiel, complété au fil du téléchargement' },
        { id: 'd', text: "Le même HTML qu'en rendu serveur, mais sans les styles" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "En rendu client, le serveur envoie une coquille, souvent une `div` vide, et le navigateur construit tout. Rien ne s'affiche tant que le script n'est pas téléchargé, analysé et exécuté, et que les données ne sont pas arrivées.",
        },
        {
          type: 'table',
          headers: ['Critère', 'Rendu client', 'Rendu serveur'],
          rows: [
            ['Premier contenu visible', 'après le JavaScript', 'dès la réponse HTML'],
            ['Charge sur le serveur', 'fichiers statiques', 'un rendu par requête'],
            ['Interactivité', 'immédiate une fois chargé', "après l'hydratation"],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Ce n'est pas un classement : une application derrière authentification, ouverte toute la journée, se moque du premier rendu. Une page publique lue une fois, non.",
        },
      ],
      tags: ['rendu'],
    },
    {
      id: 'render.pipeline.002',
      concept: 'render.csr-ssr',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Le rendu serveur rend une page interactive plus tôt que le rendu client.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Il rend la page **visible** plus tôt, pas interactive. Le JavaScript doit quand même être téléchargé et exécuté pour que les gestionnaires d'événements existent : avant cela, on voit un bouton qui ne répond pas.",
        },
        {
          type: 'paragraph',
          text: "Cet intervalle entre « ça s'affiche » et « ça répond » est la rançon du rendu serveur, et la raison pour laquelle on mesure séparément le premier affichage et la réactivité aux interactions.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Un écran qui paraît prêt mais ignore les clics est parfois plus frustrant qu'un écran manifestement en chargement. D'où l'intérêt de ne pas afficher un bouton dans un état qui promet une réaction qu'il ne peut pas encore tenir.",
        },
      ],
      tags: ['rendu'],
    },
    {
      id: 'render.pipeline.003',
      concept: 'render.ssg-isr',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quel est le principal compromis de la pré-génération au moment du build ?',
      choices: [
        {
          id: 'a',
          text: "Le contenu date du build : il faut reconstruire, ou revalider, pour qu'il change",
        },
        { id: 'b', text: 'Le premier affichage est plus lent' },
        { id: 'c', text: 'Le référencement est moins bon' },
        { id: 'd', text: 'Les pages ne peuvent pas contenir de JavaScript' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une page générée au build est un fichier : rapide à servir, mis en cache partout, et figé. Tant qu'aucun nouveau build n'a lieu, elle montre l'état du monde au moment où elle a été produite.",
        },
        {
          type: 'paragraph',
          text: "C'est pour cela que la revalidation existe : la page reste statique, mais elle est régénérée après un certain délai, ou à la demande quand le contenu change.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le bon critère n'est pas la fraîcheur idéale mais la fraîcheur acceptable. Un article de blog tolère une heure de retard, un stock en vente flash, non.",
        },
      ],
      tags: ['rendu'],
    },
    {
      id: 'render.pipeline.004',
      concept: 'render.ssg-isr',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Avec une revalidation toutes les 60 secondes, le premier visiteur arrivé après expiration reçoit la page à jour.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Il reçoit la version périmée, et c'est sa visite qui déclenche la régénération en arrière-plan. Le visiteur suivant aura la nouvelle. C'est la logique du « servir périmé pendant qu'on revalide ».",
        },
        {
          type: 'paragraph',
          text: "Le gain : personne n'attend jamais la régénération. Le prix : le contenu peut avoir un tour de retard, et le délai de revalidation n'est donc pas une garantie de fraîcheur, mais une borne sur l'ancienneté.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Quand la mise à jour doit être visible tout de suite, c'est la revalidation **à la demande** qu'il faut : déclenchée par l'événement qui change le contenu, pas par un minuteur.",
        },
      ],
      tags: ['rendu', 'cache'],
    },
    {
      id: 'render.pipeline.005',
      concept: 'render.hydration',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Qu'est-ce que l'hydratation ?",
      choices: [
        {
          id: 'a',
          text: "L'étape où le JavaScript reprend le HTML déjà rendu et y rattache l'état et les gestionnaires d'événements",
        },
        { id: 'b', text: 'Le remplacement du HTML serveur par un rendu client complet' },
        { id: 'c', text: 'Le chargement des données après le premier affichage' },
        { id: 'd', text: 'La mise en cache du HTML par le navigateur' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le serveur a produit le balisage, le client refait le même rendu en mémoire et **adopte** les éléments existants au lieu de les recréer. Rien n'est remplacé tant que les deux correspondent.",
        },
        {
          type: 'paragraph',
          text: "C'est ce qui rend le rendu serveur utile : on garde l'affichage immédiat du HTML, et on gagne l'interactivité quand le script arrive.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Le coût est réel : l'hydratation exécute le rendu de toute la page sur le fil principal, ce qui peut bloquer les interactions pendant plusieurs centaines de millisecondes sur un téléphone modeste.",
        },
      ],
      tags: ['rendu'],
    },
    {
      id: 'render.pipeline.006',
      concept: 'render.hydration',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Ce composant provoque une erreur d'hydratation.",
      context: [
        {
          type: 'code',
          language: 'tsx',
          code: 'export function Horloge() {\n  return <p>Il est {new Date().toLocaleTimeString()}</p>;\n}',
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: 'Le serveur rend une heure, le client en rend une autre quelques instants plus tard : les deux balisages diffèrent. React signale la divergence et refait le rendu de la branche côté client, ce qui annule le bénéfice du rendu serveur à cet endroit.',
        },
        {
          type: 'paragraph',
          text: "Les causes classiques sont les mêmes partout : l'heure, `Math.random`, un format dépendant de la locale du navigateur, ou la lecture de `localStorage` pendant le rendu.",
        },
        {
          type: 'code',
          language: 'tsx',
          code: "const [heure, setHeure] = useState<string | null>(null);\nuseEffect(() => setHeure(new Date().toLocaleTimeString()), []);\nreturn <p>Il est {heure ?? '…'}</p>; // le serveur et le client rendent la même chose",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Le thème sombre pose exactement ce problème, et se règle autrement : un petit script exécuté avant le premier paint, qui pose une classe sur `<html>` sans passer par le rendu React.',
        },
      ],
      tags: ['rendu'],
    },
    {
      id: 'render.pipeline.007',
      concept: 'render.streaming',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'À quoi sert une frontière `Suspense` autour de la partie lente de la page ?',
      context: [
        {
          type: 'code',
          language: 'tsx',
          code: '<main>\n  <Entete />\n  <Suspense fallback={<SqueletteStats />}>\n    <StatistiquesLentes />\n  </Suspense>\n</main>',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'À envoyer le reste de la page tout de suite, et à pousser la partie lente dans le même flux quand elle est prête',
        },
        { id: 'b', text: 'À charger la partie lente côté client, après le premier rendu' },
        { id: 'c', text: 'À mettre en cache la partie lente séparément' },
        { id: 'd', text: "À retarder la réponse jusqu'à ce que tout soit prêt" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Sans frontière, la réponse attend le maillon le plus lent. Avec, le serveur envoie immédiatement ce qui est prêt, place le substitut à l'emplacement réservé, puis transmet le vrai contenu dans la même réponse dès qu'il arrive.",
        },
        {
          type: 'paragraph',
          text: "L'utilisateur voit donc la page se composer, au lieu de regarder un écran blanc pendant que la requête la plus lente se termine.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Un substitut qui n'a pas la hauteur du contenu final provoque un décalage visuel à son remplacement. Un squelette aux bonnes dimensions n'est pas un détail esthétique, il évite de dégrader une métrique.",
        },
      ],
      tags: ['rendu', 'performance'],
    },
    {
      id: 'render.pipeline.008',
      concept: 'render.streaming',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Avec une réponse en flux, le code de statut HTTP peut encore être changé après l'envoi du premier morceau.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'Le statut et les en-têtes partent en tête de réponse. Une fois le premier octet du corps envoyé, ils sont figés : une erreur survenue pendant le flux ne peut plus transformer un 200 en 500.',
        },
        {
          type: 'paragraph',
          text: "C'est la contrepartie du streaming, et elle vaut aussi pour une redirection : elle doit être décidée avant de commencer à écrire. D'où l'habitude de faire les vérifications qui peuvent échouer, authentification et existence de la ressource, avant la première frontière `Suspense`.",
        },
      ],
      tags: ['rendu', 'http'],
    },
    {
      id: 'render.pipeline.009',
      concept: 'render.server-components',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Pourquoi ce composant serveur échoue-t-il ?',
      context: [
        {
          type: 'code',
          language: 'tsx',
          code: 'export default async function Page() {\n  const sujets = await lireSujets();\n\n  return <Liste sujets={sujets} onSelect={(id) => console.log(id)} />;\n}',
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Une fonction ne peut pas traverser la frontière serveur-client : les propriétés passées doivent être sérialisables',
        },
        { id: 'b', text: 'Un composant serveur ne peut pas être `async`' },
        { id: 'c', text: 'Un composant serveur ne peut pas recevoir de données' },
        { id: 'd', text: "Parce qu'il manque `use client` en haut du fichier" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Ce qui passe du serveur au client est sérialisé : des objets, des tableaux, des chaînes, des dates. Un gestionnaire d'événement est du code, et le code ne se sérialise pas.",
        },
        {
          type: 'paragraph',
          text: "La réponse n'est pas de tout basculer côté client, mais de placer la frontière au bon endroit : le composant serveur passe les **données**, et un petit composant client porte l'interactivité.",
        },
        {
          type: 'code',
          language: 'tsx',
          code: "// liste.tsx\n'use client';\nexport function Liste({ sujets }) {\n  return sujets.map((s) => <button key={s.id} onClick={() => choisir(s.id)}>{s.nom}</button>);\n}",
        },
      ],
      tags: ['rendu', 'react'],
    },
    {
      id: 'render.pipeline.010',
      concept: 'render.server-components',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "`use client` en haut d'un fichier empêche ce composant d'être rendu sur le serveur.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "La directive marque une **frontière**, pas une exclusion : le composant est quand même rendu sur le serveur pour produire le HTML initial, puis hydraté sur le client. Ce qu'elle change, c'est que son code part dans le bundle et qu'il peut utiliser l'état et les événements.",
        },
        {
          type: 'paragraph',
          text: "D'où une conséquence souvent découverte à la dure : le code d'un composant client s'exécute aussi côté serveur au premier rendu. Lire `window` directement dans son corps échoue, même avec la directive.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Pour un code vraiment réservé au navigateur, il faut un effet, qui ne s'exécute qu'après le montage, ou un import dynamique qui désactive le rendu serveur de ce composant.",
        },
      ],
      tags: ['rendu', 'react'],
    },
  ],
};
