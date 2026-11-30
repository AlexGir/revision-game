import type { Chapter } from '../../types';

/** Node.js, flux et données binaires. */
export const streams: Chapter = {
  id: 'streams',
  name: 'Flux et buffers',
  description: 'Contre-pression, pipeline, encodages, modes de lecture.',
  questions: [
    {
      id: 'node.streams.001',
      concept: 'node.backpressure',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que signale `write()` en renvoyant `false` ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'for (const row of millionsDeLignes) {\n  const ok = output.write(JSON.stringify(row) + "\\n");\n  // `ok` vaut false à partir d\'un certain point\n}',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Le tampon interne est plein : il faut attendre l'événement `drain` avant de continuer",
        },
        { id: 'b', text: "L'écriture a échoué et les données sont perdues" },
        { id: 'c', text: 'Le flux est fermé' },
        { id: 'd', text: "L'écriture est terminée et le tampon est vide" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`false` ne veut pas dire « échec » : les données sont bien acceptées, mais mises en file d'attente parce que le consommateur est plus lent que le producteur. Continuer à écrire sans attendre fait gonfler ce tampon en mémoire jusqu'à épuiser le processus.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "for (const row of rows) {\n  if (!output.write(JSON.stringify(row) + '\\n')) {\n    await once(output, 'drain'); // on attend que le tampon se vide\n  }\n}",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est la contre-pression : le mécanisme qui fait qu'une copie de fichier de 10 Go tient dans quelques mégaoctets de mémoire au lieu de tout charger.",
        },
      ],
      tags: ['flux'],
    },
    {
      id: 'node.streams.002',
      concept: 'node.backpressure',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Ce code charge tout le fichier en mémoire avant de commencer à envoyer la réponse.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/export', (req, res) => {\n  createReadStream('export.csv').pipe(res);\n});",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`pipe` lit par morceaux et gère la contre-pression tout seul : il met la source en pause quand la destination est saturée, et la relance au `drain`. La mémoire utilisée reste de l'ordre du tampon, quelle que soit la taille du fichier.",
        },
        {
          type: 'paragraph',
          text: "La version qui charge tout serait `res.send(await readFile('export.csv'))` : correcte sur un petit fichier, fatale sur un gros, et d'autant plus que plusieurs clients peuvent la demander en même temps.",
        },
      ],
      tags: ['flux'],
    },
    {
      id: 'node.streams.003',
      concept: 'node.pipeline-errors',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Quel est le défaut de ce code si la lecture échoue en cours de route ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'createReadStream(source)\n  .pipe(createGzip())\n  .pipe(createWriteStream(destination));',
        },
      ],
      choices: [
        {
          id: 'a',
          text: "L'erreur n'est pas propagée et les flux suivants restent ouverts : fuite de descripteurs et fichier tronqué",
        },
        { id: 'b', text: "Aucun : `pipe` détruit toute la chaîne en cas d'erreur" },
        { id: 'c', text: "L'erreur fait planter le processus immédiatement" },
        { id: 'd', text: 'La destination est automatiquement supprimée' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`pipe` ne transmet pas les erreurs : une erreur sur la source laisse la compression et l'écriture ouvertes. Le fichier de destination reste là, tronqué et sans rien qui le signale, et les descripteurs ne sont jamais rendus.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { pipeline } from 'node:stream/promises';\n\nawait pipeline(createReadStream(source), createGzip(), createWriteStream(destination));\n// une seule erreur à attraper, et tous les flux sont détruits proprement",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Sans `pipeline`, il faut un `.on('error', …)` sur **chaque** flux de la chaîne, et penser à détruire les autres. C'est précisément ce qu'on oublie.",
        },
      ],
      tags: ['flux', 'erreurs'],
    },
    {
      id: 'node.streams.004',
      concept: 'node.pipeline-errors',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Si la compression échoue ici, le flux de lecture et le flux d'écriture sont fermés automatiquement.",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "import { pipeline } from 'node:stream/promises';\n\nawait pipeline(createReadStream(input), createBrotliCompress(), createWriteStream(output));",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "C'est tout l'intérêt de `pipeline` : quel que soit le maillon qui échoue, les autres sont détruits et la promesse est rejetée avec l'erreur d'origine. Plus de descripteur abandonné, plus d'écriture qui continue dans le vide.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: 'Le fichier de sortie partiel, lui, reste sur le disque : `pipeline` ferme les flux, il ne nettoie pas derrière eux. Pour une écriture atomique, écrire dans un fichier temporaire puis le renommer une fois la promesse tenue.',
        },
      ],
      tags: ['flux', 'erreurs'],
    },
    {
      id: 'node.streams.005',
      concept: 'node.buffers',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Pourquoi ce code produit-il parfois des caractères abîmés ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "let body = '';\nreq.on('data', (chunk) => {\n  body += chunk;\n});\nreq.on('end', () => {\n  const data = JSON.parse(body);\n});",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Chaque morceau est décodé séparément, et un caractère multi-octets peut être coupé entre deux morceaux',
        },
        { id: 'b', text: 'Parce que `+=` est trop lent et perd des morceaux sous charge' },
        { id: 'c', text: "Parce que `JSON.parse` n'accepte pas les accents" },
        { id: 'd', text: "Parce qu'il manque `req.setEncoding('utf8')` pour accepter les accents" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Un `Buffer` concaténé à une chaîne est converti en UTF-8 morceau par morceau. Or un « é » occupe deux octets : si la coupure tombe entre les deux, chaque moitié est décodée seule et donne un caractère de remplacement. Le bug est rare, dépend de la taille des morceaux, et ne se reproduit jamais en local sur une petite charge utile.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const chunks = [];\nreq.on('data', (chunk) => chunks.push(chunk));\nreq.on('end', () => {\n  const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));\n});",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: 'En pratique, on laisse `express.json()` faire ce travail. Mais le piège vaut pour tout flux lu à la main : accumuler des `Buffer`, décoder à la fin.',
        },
      ],
      tags: ['buffers', 'encodage'],
    },
    {
      id: 'node.streams.006',
      concept: 'node.buffers',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: "`Buffer.from('café').length` vaut 4.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "La longueur d'un `Buffer` se compte en **octets**, pas en caractères. En UTF-8, « é » en occupe deux : le résultat est 5.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "'café'.length;                      // 4  — caractères\nBuffer.from('café').length;          // 5  — octets\nBuffer.from('café', 'latin1').length // 4  — autre encodage, autre compte",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "D'où les limites de taille qui se trompent : une validation « 280 caractères maximum » faite sur `Buffer.length` rejette un texte parfaitement valable dès qu'il contient des accents ou des émojis.",
        },
      ],
      tags: ['buffers', 'encodage'],
    },
    {
      id: 'node.streams.007',
      concept: 'node.stream-modes',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que change ce `console.log` au comportement du programme ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const stream = createReadStream('data.txt');\nstream.on('data', (chunk) => console.log(chunk.length));\n\n// … plus loin, après une opération asynchrone\nawait setupDatabase();\nstream.pipe(destination);",
        },
      ],
      choices: [
        {
          id: 'a',
          text: 'Attacher `data` fait passer le flux en mode fluide : la lecture démarre aussitôt et des morceaux sont perdus avant le `pipe`',
        },
        { id: 'b', text: 'Rien : un écouteur `data` est purement passif' },
        { id: 'c', text: 'Le flux est mis en pause tant que le callback ne rend pas la main' },
        { id: 'd', text: 'Les morceaux sont dupliqués, lus une fois par consommateur' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Un flux lisible démarre en pause. Attacher un écouteur `data` le bascule en mode fluide et la lecture commence au tour de boucle suivant, qu'un consommateur soit prêt ou non. Pendant l'`await`, les morceaux partent dans le `console.log` et nulle part ailleurs.",
        },
        {
          type: 'paragraph',
          text: 'Les parades : attacher le `pipe` avant tout `await`, appeler `stream.pause()` en attendant, ou créer le flux au moment où on le consomme.',
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: 'Le symptôme typique est un fichier de sortie dont il manque le début, sans la moindre erreur. On soupçonne le réseau, le disque, la destination, rarement la ligne de journalisation ajoutée pour déboguer.',
        },
      ],
      tags: ['flux'],
    },
    {
      id: 'node.streams.008',
      concept: 'node.stream-modes',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Appeler `stream.pause()` fait perdre les données qui arrivent tant que le flux est en pause.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Rien n'est perdu : les données s'accumulent dans le tampon interne du flux, et la source est freinée quand ce tampon atteint son `highWaterMark`. À la reprise par `resume()`, la lecture repart où elle s'était arrêtée.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "C'est vrai d'un flux Node. Ce ne l'est pas d'une source qui n'a pas de contre-pression, comme certains abonnements à des événements réseau : là, mettre en pause le consommateur ne ralentit pas le producteur, et les messages en trop s'entassent ailleurs ou disparaissent.",
        },
      ],
      tags: ['flux'],
    },
  ],
};
