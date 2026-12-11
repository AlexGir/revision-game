import type { Chapter } from '../../types';

/** Node.js, cryptographie et secrets. */
export const crypto: Chapter = {
  id: 'crypto',
  name: 'Cryptographie et secrets',
  description: 'Aléa, hachage, signatures, et ce qui ne doit pas finir dans une image Docker.',
  questions: [
    {
      id: 'node.crypto.001',
      concept: 'node.randomness',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Comment engendrer un jeton de réinitialisation de mot de passe ?',
      choices: [
        { id: 'a', text: "`randomBytes(32).toString('hex')`, ou `randomUUID()`" },
        { id: 'b', text: '`Math.random().toString(36).slice(2)`' },
        { id: 'c', text: "`Date.now().toString(36)` plus l'identifiant de l'utilisateur" },
        { id: 'd', text: "`createHash('sha256').update(email).digest('hex')`" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`randomBytes` et `randomUUID` puisent dans le générateur cryptographique du système : leur sortie est imprévisible. Les trois autres propositions sont devinables, par force brute ou simplement parce qu'elles dérivent de données connues.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { randomBytes, randomUUID } from 'node:crypto';\n\nconst token = randomBytes(32).toString('hex'); // 256 bits\nconst id = randomUUID();                        // identifiant, pas secret",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Un jeton dérivé de l'heure ou de l'adresse e-mail se recalcule : il suffit d'essayer quelques milliers de valeurs autour de l'instant de la demande.",
        },
      ],
      tags: ['sécurité'],
    },
    {
      id: 'node.crypto.002',
      concept: 'node.randomness',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: '`Math.random()` convient pour tirer au sort la question suivante dans un quiz.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Oui, et c'est exactement ce que fait cette application. `Math.random` est rapide et suffisamment uniforme : ce qu'on lui reproche, c'est d'être prévisible, ce qui n'a aucune importance pour mélanger des questions.",
        },
        {
          type: 'paragraph',
          text: "La ligne de partage est là : tout ce qui sert de « secret » ou de preuve d'identité exige un générateur cryptographique. Un tirage, une animation, un échantillonnage de journaux, non.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: '`crypto.randomInt(min, max)` existe quand on veut les deux : un entier dans un intervalle, sans biais de modulo, et imprévisible.',
        },
      ],
      tags: ['sécurité'],
    },
    {
      id: 'node.crypto.003',
      concept: 'node.hashing',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: "Comment stocker le mot de passe d'un utilisateur ?",
      choices: [
        { id: 'a', text: 'Avec bcrypt, scrypt ou Argon2, dont le coût est réglable' },
        { id: 'b', text: 'Avec un SHA-256 salé : le sel empêche les tables arc-en-ciel' },
        { id: 'c', text: 'Chiffré avec une clé gardée côté serveur' },
        { id: 'd', text: 'Avec un SHA-512, plus long donc plus sûr' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Les fonctions de la famille SHA sont conçues pour être « rapides » : une carte graphique en calcule des milliards par seconde, et un mot de passe courant tombe en quelques minutes, sel ou pas. Le sel protège des tables précalculées, pas de la force brute.',
        },
        {
          type: 'paragraph',
          text: "bcrypt, scrypt et Argon2 sont lents « exprès », avec un coût qu'on augmente à mesure que le matériel progresse. Chiffrer serait pire que tout : une clé volée révèle tous les mots de passe en clair.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { scrypt, randomBytes } from 'node:crypto';\n// ou la bibliothèque bcrypt / argon2, qui gèrent le sel et le coût pour vous",
        },
      ],
      tags: ['sécurité'],
    },
    {
      id: 'node.crypto.004',
      concept: 'node.hashing',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ce code est une façon correcte de vérifier un mot de passe.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const hash = createHash('sha256')\n  .update(user.salt + password)\n  .digest('hex');\n\nreturn hash === user.passwordHash;",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Deux défauts, chacun suffisant : SHA-256 est bien trop rapide pour un mot de passe, et la comparaison avec `===` s'arrête au premier caractère différent, ce qui laisse mesurer le temps de réponse pour deviner la valeur.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { timingSafeEqual } from 'node:crypto';\n\n// Avec bcrypt : la comparaison est déjà en temps constant\nconst ok = await bcrypt.compare(password, user.passwordHash);",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'La règle à retenir : pour un mot de passe, une fonction lente et dédiée ; pour comparer deux secrets de même longueur, `timingSafeEqual`, jamais `===`.',
        },
      ],
      tags: ['sécurité'],
    },
    {
      id: 'node.crypto.005',
      concept: 'node.hmac-signatures',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        'Un webhook envoie une signature dans un en-tête. Comment vérifier que la charge utile vient bien de lui ?',
      choices: [
        {
          id: 'a',
          text: 'Recalculer un HMAC du corps brut avec le secret partagé, puis comparer en temps constant',
        },
        { id: 'b', text: 'Comparer un SHA-256 du corps à la signature reçue' },
        { id: 'c', text: "Vérifier que l'adresse IP appartient au fournisseur" },
        { id: 'd', text: 'Décoder la signature en base64 et comparer son contenu au corps' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un hachage simple ne prouve rien : n'importe qui peut le calculer. Le HMAC mêle un « secret partagé » au contenu, et seul celui qui détient ce secret peut produire une signature valable.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const expected = createHmac('sha256', secret).update(rawBody).digest();\nconst received = Buffer.from(req.get('X-Signature') ?? '', 'hex');\n\nif (expected.length !== received.length || !timingSafeEqual(expected, received)) {\n  return res.status(401).end();\n}",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Le calcul porte sur le « corps brut », avant toute analyse : `express.json()` reconstruit un objet puis le re-sérialise différemment, et la signature ne correspond plus. D'où l'option `verify` d'`express.json`, qui permet de garder les octets d'origine.",
        },
      ],
      tags: ['sécurité', 'http'],
    },
    {
      id: 'node.crypto.006',
      concept: 'node.hmac-signatures',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Cette comparaison de signatures est sûre.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const expected = createHmac('sha256', secret).update(body).digest('hex');\n\nif (expected === receivedSignature) {\n  accept();\n}",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "La comparaison de chaînes s'interrompt au premier caractère qui diffère. Le temps de réponse révèle donc combien de caractères étaient corrects, et permet de reconstruire la signature caractère par caractère, en quelques milliers de requêtes.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(receivedSignature, 'hex'));\n// compare toujours la totalité, quel que soit l'endroit de la différence",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "`timingSafeEqual` exige deux tampons de « même longueur », faute de quoi il lève une erreur. Il faut donc vérifier la longueur d'abord, et traiter l'écart comme un refus.",
        },
      ],
      tags: ['sécurité'],
    },
    {
      id: 'node.crypto.007',
      concept: 'node.secrets-handling',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "Où placer la clé d'API d'un service tiers dans une application conteneurisée ?",
      choices: [
        {
          id: 'a',
          text: "Dans une variable d'environnement fournie au démarrage du conteneur",
        },
        { id: 'b', text: 'Dans un `ARG` du Dockerfile, passé au moment du build' },
        {
          id: 'c',
          text: 'Dans un fichier `.env` commité, pour que le déploiement soit reproductible',
        },
        { id: 'd', text: 'Dans le code, mais encodée en base64' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un secret fourni à l'exécution ne laisse pas de trace dans l'image : il se change sans reconstruire, et diffère entre les environnements.",
        },
        {
          type: 'paragraph',
          text: "Un `ARG` reste visible dans l'historique de l'image, qu'on relit avec `docker history`. Un `.env` commité est dans l'historique Git pour toujours, même supprimé ensuite. Et le base64 n'est pas un chiffrement, juste un encodage.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'Le test qui tranche : si le secret se retrouve dans quelque chose qui se partage (une image, un dépôt, un journal), il est compromis. Y compris quand ce dépôt est privé, car il ne le restera pas forcément.',
        },
      ],
      tags: ['sécurité', 'production'],
    },
    {
      id: 'node.crypto.008',
      concept: 'node.secrets-handling',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Supprimer un secret commité par erreur, puis pousser le correctif, suffit à le protéger.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Le secret reste dans l'historique : n'importe qui peut remonter au commit précédent. Sur un dépôt public, il a de surcroît été indexé en quelques minutes par des robots qui surveillent exactement cela.",
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Révoquer le secret chez le fournisseur, tout de suite : cette étape est la seule qui compte',
            'En engendrer un nouveau et le placer hors du dépôt',
            "Nettoyer l'historique si le dépôt est privé et peu partagé, en sachant que cela réécrit les commits",
          ],
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Inverser l'ordre est l'erreur classique : on nettoie l'historique d'abord, on révoque ensuite, et le secret est resté exploitable pendant tout ce temps.",
        },
      ],
      tags: ['sécurité'],
    },
  ],
};
