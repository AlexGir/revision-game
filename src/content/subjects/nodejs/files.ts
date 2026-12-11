import type { Chapter } from '../../types';

/** Node.js, système de fichiers et chemins. */
export const files: Chapter = {
  id: 'files',
  name: 'Fichiers et chemins',
  description: 'fs/promises, join ou resolve, chemins venus du client, états qui changent.',
  questions: [
    {
      id: 'node.files.001',
      concept: 'node.fs-promises',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Que vaut `content` ici ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "import { readFile } from 'node:fs/promises';\n\nconst content = await readFile('notes.txt');",
        },
      ],
      choices: [
        { id: 'a', text: 'Un `Buffer` : sans encodage précisé, le contenu reste binaire' },
        { id: 'b', text: 'Une chaîne de caractères en UTF-8' },
        { id: 'c', text: 'Un objet `{ content, encoding }`' },
        { id: 'd', text: 'Un flux lisible' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Sans second argument, la lecture rend les octets tels quels. C'est volontaire : un fichier n'est pas forcément du texte, et deviner son encodage serait une mauvaise idée.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "await readFile('notes.txt');            // Buffer\nawait readFile('notes.txt', 'utf8');    // string\n(await readFile('notes.txt')).toString('utf8'); // idem, plus tardif",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le piège est discret parce que `JSON.parse` et la concaténation acceptent un `Buffer` en le convertissant tout seuls. Jusqu'au jour où le fichier contient un accent coupé en deux, ou bien un BOM.",
        },
      ],
      tags: ['fichiers'],
    },
    {
      id: 'node.files.002',
      concept: 'node.fs-promises',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Ce code crée le dossier `exports/2026/` au besoin.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "await writeFile('exports/2026/janvier.csv', rows);",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "L'écriture échoue avec `ENOENT` si un dossier parent manque : elle crée le fichier, jamais l'arborescence. C'est à l'appelant de préparer le terrain.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "import { mkdir, writeFile } from 'node:fs/promises';\nimport { dirname } from 'node:path';\n\nconst target = 'exports/2026/janvier.csv';\nawait mkdir(dirname(target), { recursive: true }); // ne se plaint pas s'il existe déjà\nawait writeFile(target, rows);",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "`recursive: true` fait deux choses : il crée toute la chaîne de dossiers, et il reste silencieux si elle existe déjà. C'est ce qui évite le `try/catch` sur `EEXIST`.",
        },
      ],
      tags: ['fichiers'],
    },
    {
      id: 'node.files.003',
      concept: 'node.path-join',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Que valent ces deux chemins ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "path.join('/var/app', '/uploads', 'photo.png');\npath.resolve('/var/app', '/uploads', 'photo.png');",
        },
      ],
      choices: [
        {
          id: 'a',
          text: '`/var/app/uploads/photo.png` puis `/uploads/photo.png`',
        },
        { id: 'b', text: 'Les deux valent `/var/app/uploads/photo.png`' },
        { id: 'c', text: 'Les deux valent `/uploads/photo.png`' },
        { id: 'd', text: '`/uploads/photo.png` puis `/var/app/uploads/photo.png`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`join` colle les morceaux et normalise. `resolve` construit un chemin absolu en partant de la droite : dès qu'il rencontre un segment absolu, il oublie tout ce qui précède.",
        },
        {
          type: 'table',
          headers: ['Appel', 'Résultat'],
          rows: [
            ["join('/var/app', 'uploads')", '/var/app/uploads'],
            ["join('/var/app', '/uploads')", '/var/app/uploads'],
            ["resolve('/var/app', '/uploads')", '/uploads'],
            ["resolve('uploads')", 'le dossier courant suivi de /uploads'],
          ],
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "D'où une classe de bugs où un chemin de configuration commençant par une barre oblique fait écrire les fichiers à la racine du disque au lieu du dossier de l'application.",
        },
      ],
      tags: ['chemins'],
    },
    {
      id: 'node.files.004',
      concept: 'node.path-join',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Ces deux lignes produisent le même chemin sur toutes les plateformes.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "const a = import.meta.dirname + '/views/' + name;\nconst b = path.join(import.meta.dirname, 'views', name);",
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: 'La concaténation ne normalise rien : un séparateur en trop donne `views//index.html`, un `name` qui commence par une barre oblique casse le chemin, et sous Windows on obtient un mélange de barres dans les deux sens.',
        },
        {
          type: 'paragraph',
          text: "`path.join` normalise, résout les `..` et emploie le séparateur du système. C'est aussi ce qui rend le code testable sur un poste Windows alors que la production tourne sous Linux.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Une exception : pour une URL, c'est l'inverse. `path.join` y mettrait des contre-obliques sous Windows. Une URL se construit avec `new URL(...)` ou `path.posix.join`.",
        },
      ],
      tags: ['chemins'],
    },
    {
      id: 'node.files.005',
      concept: 'node.path-traversal',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Quelle requête permet de lire un fichier hors du dossier prévu ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "app.get('/files/:name', async (req, res) => {\n  const file = path.join('/srv/uploads', req.params.name);\n  res.send(await readFile(file));\n});",
        },
      ],
      choices: [
        { id: 'a', text: '`GET /files/..%2F..%2Fetc%2Fpasswd`' },
        { id: 'b', text: 'Aucune : `path.join` empêche de sortir du dossier' },
        { id: 'c', text: 'Aucune : Express refuse les points dans un paramètre' },
        { id: 'd', text: '`GET /files/%00etc/passwd`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`path.join` normalise, ce qui veut dire qu'il « applique » les `..` au lieu de les refuser : `join('/srv/uploads', '../../etc/passwd')` vaut `/etc/passwd`. Express décode le paramètre avant de le passer, donc l'encodage en `%2F` ne change rien.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "const root = '/srv/uploads';\nconst file = path.resolve(root, req.params.name);\n\nif (!file.startsWith(root + path.sep)) {\n  return res.status(400).json({ error: 'chemin invalide' });\n}",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "La vérification se fait « après » résolution, jamais sur la chaîne reçue : chercher `..` dans l'entrée se contourne de dix façons, comparer le chemin résolu à la racine n'en laisse aucune.",
        },
      ],
      tags: ['chemins', 'sécurité'],
    },
    {
      id: 'node.files.006',
      concept: 'node.path-traversal',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Ce contrôle suffit à garantir que le fichier servi est dans `publicDir`.',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: 'const requested = path.resolve(publicDir, userPath);\nif (requested.startsWith(publicDir)) {\n  return send(requested);\n}',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Il manque le séparateur. Avec `publicDir = '/srv/public'`, le chemin `/srv/public-prive/secret.txt` commence bien par `/srv/public` et passe le contrôle, alors qu'il désigne un tout autre dossier.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: 'if (requested === publicDir || requested.startsWith(publicDir + path.sep)) {\n  return send(requested);\n}',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: '`path.relative(publicDir, requested)` donne une autre lecture, souvent plus claire : le résultat ne doit ni commencer par `..` ni être absolu. Et pour servir des fichiers statiques, `express.static` fait déjà tout cela correctement.',
        },
      ],
      tags: ['chemins', 'sécurité'],
    },
    {
      id: 'node.files.007',
      concept: 'node.fs-races',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Quel reproche fait-on à ce code ?',
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "if (existsSync(cachePath)) {\n  return JSON.parse(await readFile(cachePath, 'utf8'));\n}\nreturn rebuildCache();",
        },
      ],
      choices: [
        {
          id: 'a',
          text: "Le fichier peut disparaître entre le test et la lecture : il faut lire et traiter l'échec",
        },
        { id: 'b', text: '`existsSync` renvoie une promesse, il manque un `await`' },
        { id: 'c', text: '`existsSync` est obsolète et sera retiré de Node' },
        { id: 'd', text: 'Il faut toujours `stat` avant de lire, pour connaître la taille' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: 'Tester puis agir laisse une fenêtre entre les deux : un nettoyage, un autre processus ou un déploiement peuvent supprimer le fichier entre-temps. La lecture échoue alors là où le code se croyait en terrain sûr.',
        },
        {
          type: 'code',
          language: 'javascript',
          code: "try {\n  return JSON.parse(await readFile(cachePath, 'utf8'));\n} catch (error) {\n  if (error.code !== 'ENOENT') throw error;\n  return rebuildCache();\n}",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "La règle vaut au-delà des fichiers : demander pardon plutôt que la permission évite toute une famille de bugs qui n'apparaissent que sous charge, ou une fois sur mille.",
        },
      ],
      tags: ['fichiers'],
    },
    {
      id: 'node.files.008',
      concept: 'node.fs-races',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        'Remplacer `existsSync` par `await stat(path)` dans un `try/catch` supprime le problème de concurrence.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "Non : c'est toujours deux opérations là où il en faut une. `stat` peut réussir et la lecture qui suit échouer, exactement comme avec `existsSync`. Seule l'opération utile, tentée directement, est atomique.",
        },
        {
          type: 'paragraph',
          text: "`stat` reste utile pour ce qu'il dit vraiment : une taille, une date, un type. Pas pour décider si une opération ultérieure va réussir.",
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Le cas le plus sensible est l'écriture conditionnelle : tester l'absence d'un fichier avant de le créer ne protège de rien. Le drapeau `wx` d'`open` fait le test et la création en une seule opération, côté système.",
        },
      ],
      tags: ['fichiers'],
    },
  ],
};
