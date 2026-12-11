import type { Chapter } from '../../types';

/** Communication réseau : le protocole que tout le reste emprunte. */
export const http: Chapter = {
  id: 'http',
  name: 'HTTP, le socle',
  description: 'Méthodes, codes de statut, en-têtes de cache, CORS, cookies.',
  questions: [
    {
      id: 'net.http.001',
      concept: 'net.methods',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quelle méthode est idempotente sans être sûre ?',
      choices: [
        { id: 'a', text: '`PUT`' },
        { id: 'b', text: '`GET`' },
        { id: 'c', text: '`POST`' },
        { id: 'd', text: '`PATCH`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Sûre veut dire sans effet de bord : la requête ne modifie rien. Idempotente veut dire que la répéter laisse le serveur dans le même état qu'un seul appel. `PUT` modifie, donc n'est pas sûre, mais remplacer deux fois la même ressource par la même valeur donne le même résultat.",
        },
        {
          type: 'table',
          headers: ['Méthode', 'Sûre', 'Idempotente'],
          rows: [
            ['`GET`', 'oui', 'oui'],
            ['`PUT`', 'non', 'oui'],
            ['`DELETE`', 'non', 'oui'],
            ['`POST`', 'non', 'non'],
            ['`PATCH`', 'non', 'non'],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Ce n'est pas de la théorie : un client, un proxy ou une passerelle peut rejouer une requête idempotente après un délai sans réponse. C'est précisément ce qu'il ne doit jamais faire avec un `POST`.",
        },
      ],
      tags: ['http'],
    },
    {
      id: 'net.http.002',
      concept: 'net.methods',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Répéter un `DELETE` sur la même ressource casse son idempotence.',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "L'idempotence porte sur l'état du serveur, pas sur le code de réponse. Après le premier appel la ressource est supprimée ; le second ne supprime rien de plus, même s'il répond 404 au lieu de 204.",
        },
        {
          type: 'paragraph',
          text: "La confusion est fréquente parce qu'on regarde la réponse plutôt que l'effet. Un `POST` répété, lui, crée deux ressources : c'est un effet, et c'est ce qui le rend non idempotent.",
        },
      ],
      tags: ['http'],
    },
    {
      id: 'net.http.003',
      concept: 'net.status',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Quelle est la différence entre 401 et 403 ?',
      choices: [
        {
          id: 'a',
          text: "401 : le client n'est pas authentifié ou ses identifiants sont invalides. 403 : il est identifié, mais le droit lui manque",
        },
        { id: 'b', text: '401 pour une API, 403 pour une page web' },
        { id: 'c', text: "403 : la ressource n'existe pas. 401 : elle existe mais est protégée" },
        { id: 'd', text: 'Les deux sont équivalents, le choix est une convention' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "401 signifie « je ne sais pas qui tu es », et la réponse doit porter un en-tête `WWW-Authenticate` qui dit comment s'authentifier. 403 signifie « je sais qui tu es, et ce n'est pas permis » : se réauthentifier ne changera rien.",
        },
        {
          type: 'paragraph',
          text: 'La distinction est utile côté client : sur un 401, on redirige vers la connexion ou on rafraîchit le jeton. Sur un 403, on affiche un refus, parce que recommencer donnera le même résultat.',
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Pour une ressource dont l'existence même est confidentielle, certaines API répondent 404 là où 403 serait exact : révéler qu'une ressource existe est déjà une fuite.",
        },
      ],
      tags: ['http'],
    },
    {
      id: 'net.http.004',
      concept: 'net.status',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Une redirection 302 peut transformer un `POST` en `GET`.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "C'est le comportement historique, et les navigateurs le respectent encore : sur un 301 ou un 302, un `POST` est souvent rejoué en `GET`, sans son corps. La spécification a dû acter l'usage.",
        },
        {
          type: 'table',
          headers: ['Code', 'Permanent', 'Méthode conservée'],
          rows: [
            ['301', 'oui', 'non garantie'],
            ['302', 'non', 'non garantie'],
            ['307', 'non', 'oui'],
            ['308', 'oui', 'oui'],
          ],
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "D'où le bug classique : une redirection de `http` vers `https`, ou avec et sans barre finale, qui avale silencieusement le corps d'un envoi de formulaire. 307 et 308 existent pour cela.",
        },
      ],
      tags: ['http'],
    },
    {
      id: 'net.http.005',
      concept: 'net.headers',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Quelle est la différence entre `no-cache` et `no-store` ?',
      context: [
        {
          type: 'code',
          language: 'http',
          code: 'Cache-Control: no-cache\nCache-Control: no-store',
        },
      ],
      choices: [
        {
          id: 'a',
          text: '`no-cache` autorise le stockage mais impose une revalidation avant réutilisation. `no-store` interdit de conserver la réponse',
        },
        { id: 'b', text: "Les deux interdisent toute mise en cache, `no-store` est l'ancien nom" },
        { id: 'c', text: '`no-cache` ne concerne que les proxys, `no-store` que le navigateur' },
        { id: 'd', text: '`no-store` autorise le cache mémoire mais pas le cache disque' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Le nom `no-cache` est trompeur : la réponse peut être gardée, mais pas servie sans demander au serveur si elle est toujours valable. C'est le couple avec `ETag` qui permet un 304 et évite de retransmettre le corps.",
        },
        {
          type: 'paragraph',
          text: "`no-store` est l'interdiction réelle : rien n'est écrit, ni en mémoire, ni sur disque. C'est ce qu'il faut pour une réponse contenant des données personnelles ou un jeton.",
        },
        {
          type: 'code',
          language: 'http',
          code: 'HTTP/1.1 200 OK\nETag: "a7f3"\nCache-Control: no-cache\n\n→ la requête suivante envoie If-None-Match: "a7f3" et reçoit 304 si rien n\'a changé',
        },
      ],
      tags: ['http', 'cache'],
    },
    {
      id: 'net.http.006',
      concept: 'net.headers',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt:
        "Un `Content-Type` incorrect peut empêcher le serveur de lire le corps d'une requête.",
      context: [
        {
          type: 'code',
          language: 'javascript',
          code: "await fetch('/api/reponses', {\n  method: 'POST',\n  body: JSON.stringify({ choix: 'a' }),\n});",
        },
      ],
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "Rien ici ne déclare du JSON. Le serveur reçoit un corps qu'il ne sait pas interpréter : avec Express, `express.json()` ne s'applique pas et `req.body` reste vide, ce qui se manifeste par un champ manquant plutôt que par une erreur de parsing.",
        },
        {
          type: 'code',
          language: 'javascript',
          code: "await fetch('/api/reponses', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ choix: 'a' }),\n});",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "Le symptôme typique est une validation qui échoue sur un champ que le client jure avoir envoyé. Regarder les en-têtes de la requête dans l'onglet réseau tranche en dix secondes.",
        },
      ],
      tags: ['http'],
    },
    {
      id: 'net.http.007',
      concept: 'net.cors',
      format: 'multiple-choice',
      difficulty: 'advanced',
      revision: 1,
      prompt: 'Que protège réellement CORS ?',
      choices: [
        {
          id: 'a',
          text: "L'utilisateur du navigateur : le mécanisme empêche un script d'une origine de lire la réponse d'une autre origine",
        },
        { id: 'b', text: "Le serveur : il bloque les requêtes venues d'origines non autorisées" },
        { id: 'c', text: 'Les données en transit, par chiffrement' },
        { id: 'd', text: "L'API contre la surcharge" },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "CORS est appliqué par le navigateur, pas par le serveur. La requête simple est bel et bien envoyée, le serveur l'exécute, et c'est la lecture de la réponse par le script qui est refusée faute d'en-tête l'autorisant.",
        },
        {
          type: 'paragraph',
          text: "Conséquence directe : CORS ne protège aucune API. Un client qui n'est pas un navigateur, `curl` par exemple, ignore tout cela. L'autorisation reste la responsabilité du serveur.",
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "Croire qu'une erreur CORS signifie que la requête n'est pas partie fait chercher le problème du mauvais côté. Elle est partie, et pour un `POST` elle a peut-être déjà écrit en base.",
        },
      ],
      tags: ['http', 'sécurité'],
    },
    {
      id: 'net.http.008',
      concept: 'net.cors',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt:
        "Cette configuration permet au navigateur d'envoyer les cookies vers une autre origine.",
      context: [
        {
          type: 'code',
          language: 'http',
          code: 'Access-Control-Allow-Origin: *\nAccess-Control-Allow-Credentials: true',
        },
      ],
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "L'astérisque et les identifiants sont incompatibles : quand la requête porte des cookies, le navigateur exige une origine nommée explicitement, et rejette la réponse si elle répond par un joker.",
        },
        {
          type: 'paragraph',
          text: "Il faut donc renvoyer l'origine exacte, après l'avoir vérifiée contre une liste, et ajouter `Vary: Origin` pour qu'un cache ne serve pas à une origine la réponse calculée pour une autre.",
        },
        {
          type: 'code',
          language: 'http',
          code: 'Access-Control-Allow-Origin: https://revisions.alexandregiraud.tech\nAccess-Control-Allow-Credentials: true\nVary: Origin',
        },
      ],
      tags: ['http', 'sécurité'],
    },
    {
      id: 'net.http.009',
      concept: 'net.cookies',
      format: 'multiple-choice',
      difficulty: 'intermediate',
      revision: 1,
      prompt: 'Quel attribut empêche un script de lire un cookie de session ?',
      choices: [
        { id: 'a', text: '`HttpOnly`' },
        { id: 'b', text: '`Secure`' },
        { id: 'c', text: '`SameSite=Strict`' },
        { id: 'd', text: '`Path=/`' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`HttpOnly` retire le cookie de `document.cookie` : il continue d'être envoyé avec les requêtes, mais aucun JavaScript ne peut le lire. C'est ce qui limite les dégâts d'une injection de script.",
        },
        {
          type: 'table',
          headers: ['Attribut', 'Effet'],
          rows: [
            ['`HttpOnly`', 'illisible par JavaScript'],
            ['`Secure`', 'envoyé seulement en HTTPS'],
            ['`SameSite`', "limite l'envoi depuis un autre site"],
            ['`Max-Age`', 'durée de vie'],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "C'est l'argument décisif du cookie face au stockage local pour un jeton de session : rien dans `localStorage` n'est protégé d'un script injecté.",
        },
      ],
      tags: ['http', 'sécurité'],
    },
    {
      id: 'net.http.010',
      concept: 'net.cookies',
      format: 'true-false',
      difficulty: 'advanced',
      revision: 1,
      prompt: "`SameSite=None` suffit pour qu'un cookie soit envoyé depuis un autre site.",
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: "`SameSite=None` doit être accompagné de `Secure`, sinon les navigateurs rejettent le cookie. Autoriser l'envoi entre sites sans exiger HTTPS reviendrait à le laisser passer en clair.",
        },
        {
          type: 'code',
          language: 'http',
          code: 'Set-Cookie: session=…; HttpOnly; Secure; SameSite=None   → accepté\nSet-Cookie: session=…; HttpOnly; SameSite=None           → rejeté',
        },
        {
          type: 'callout',
          variant: 'warning',
          text: "Le défaut actuel est `SameSite=Lax`, ce qui change le comportement d'un cookie qui ne déclarait rien : il ne part plus sur une requête inter-site, sauf navigation de premier niveau. Un flux d'authentification tiers peut en dépendre.",
        },
      ],
      tags: ['http', 'sécurité'],
    },
  ],
};
