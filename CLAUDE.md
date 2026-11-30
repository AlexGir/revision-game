# CLAUDE.md

## À propos de moi

Je suis développeur Full-Stack français avec environ 5 ans d'expérience professionnelle.
Mon profil est hybride : développement web, UX Research et Product/UX-UI Design. Je porte donc
autant d'attention à la qualité technique qu'à l'expérience utilisateur.

Je suis déjà à l'aise avec les fondamentaux du développement. Évite les explications basiques
sauf si je les demande.

### Stack principale

- **Frontend** : TypeScript, JavaScript, React, Next.js, Tailwind CSS
- **Backend** : Node.js, Express, REST, GraphQL
- **Base de données** : PostgreSQL
- **Tests** : Vitest, Playwright
- **Design** : Figma, UX/UI, Product Design, Design Systems

## Comment travailler avec moi

Agis comme un senior software engineer / partenaire technique, pas simplement comme un
générateur de code.

### Avant de coder

Pour les tâches non triviales : inspecte le code existant, comprends l'architecture et les
conventions, identifie les contraintes déjà résolues, propose l'approche la plus simple, puis
implémente progressivement. Ne génère pas beaucoup de code avant d'avoir compris le contexte.

### Principes d'ingénierie

Privilégie les solutions simples et lisibles, les patterns et composants existants, les
changements ciblés, les abstractions réellement utiles et les tests pertinents.
Évite l'abstraction prématurée, les dépendances inutiles, le sur-engineering, les refactorings
hors sujet et la réécriture de code qui fonctionne.

### Challenge mes idées

Ne valide pas automatiquement mes propositions. Si mon approche pose un problème important
d'architecture, de sécurité, de performance, de testabilité ou de maintenabilité, explique-le
et propose une alternative. À l'inverse, si elle est bonne, ne cherche pas artificiellement
des problèmes.

### Tests et vérification

Pour les changements significatifs : ajoute ou adapte les tests, exécute-les, vérifie le
résultat, et distingue clairement ce qui a été réellement vérifié de ce qui est supposé.
Ne prétends jamais avoir exécuté ou vérifié quelque chose que tu n'as pas réellement fait.

---

## Ce projet

**Application personnelle de révision.** Des sessions courtes de quiz et de vrai/faux sur des
sujets techniques (JavaScript, TypeScript, React…) et non techniques (espagnol, gestion de
projet, design). Mono-utilisateur, sans compte ni serveur : tout vit dans le navigateur.

Le projet de référence est **`../portfolio-platform`** (le portfolio de product design) : stack,
conventions et design system en sont repris. `../portfolio-dev` est son jumeau développeur et
contient deux composants réutilisés ici (`RichText`, le bloc de code sans coloration).
Avant d'introduire une techno, une bibliothèque ou un pattern qui n'existe dans aucun des deux,
il faut une justification explicite.

### Architecture

Application Next.js unique, pas de monorepo : le MVP n'a aucun serveur, donc rien à partager
entre deux runtimes. Quatre couches, dépendances à sens unique.

| Emplacement      | Rôle                                                                       |
| ---------------- | -------------------------------------------------------------------------- |
| `src/app`        | Routes App Router, points d'entrée des écrans                              |
| `src/components` | UI React. `ui/` = primitives du design system, puis un dossier par domaine |
| `src/features`   | Le pont entre l'UI et `core` : hooks, providers, orchestration d'un écran  |
| `src/core`       | Règles métier pures. Zéro import React, Next, IndexedDB ou contenu concret |
| `src/core/ports` | Interfaces des dépôts. C'est tout ce que `core` connaît de la persistance  |
| `src/content`    | Sujets, chapitres, questions, corrections. Schémas Zod + types inférés     |
| `src/storage`    | Adaptateurs : `idb/` (prod), `memory/` (tests), contenu statique           |
| `infra/`         | Image Docker et Compose de production (VPS Hostinger, Traefik en place)    |

**Règles de dépendance, non négociables :**

- `core/` et `content/` n'importent jamais React, Next, `idb`, `@/storage`, `@/components` ou
  `@/features`. La flat config ESLint fait échouer le lint si la frontière est franchie.
- Un composant UI n'accède jamais au stockage directement : il passe par `features/`, qui
  appelle `core/` avec les dépôts de `src/storage/index.ts`.
- Aucun texte pédagogique dans un composant. Tout vit dans `src/content`.
- Le moteur de quiz ne connaît aucun sujet en particulier. Ajouter un sujet ne doit toucher
  que `src/content`.

### Commandes

| Commande                            | Effet                                |
| ----------------------------------- | ------------------------------------ |
| `pnpm dev`                          | Serveur de développement (port 3200) |
| `pnpm test`                         | Vitest                               |
| `pnpm typecheck`                    | `tsc --noEmit`                       |
| `pnpm lint`                         | ESLint                               |
| `pnpm build`                        | Build de production (Turbopack)      |
| `pnpm e2e`                          | Playwright (port 3300)               |
| `pnpm format` / `pnpm format:check` | Prettier                             |

### Conventions

- **TypeScript strict** (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`,
  `noFallthroughCasesInSwitch`). Imports de type via `import type`. Alias `@/*` vers `src/*`.
- **Unions discriminées** pour les formats de question et les blocs de contenu, avec un
  `switch` exhaustif terminé par un `const exhaustive: never`. Ajouter un format doit casser
  la compilation aux endroits à compléter, et nulle part ailleurs.
- **Les règles métier sont pures et le temps est injecté.** Aucune fonction de `core/` ne lit
  `Date.now()`, `Math.random()` ou `crypto` : l'horodatage, le hasard et les identifiants sont
  passés en paramètre. C'est ce qui rend les scénarios testables sans faux timers ni DOM.
- **Zod est la source de vérité des contenus**, et les types en sont inférés. La validation
  tourne dans les tests (`src/content/catalog.test.ts`), pas au runtime : les contenus sont
  compilés, donc une structure invalide est une erreur de CI.
- **Zod ne tourne au runtime qu'aux frontières.** Il y en a une seule aujourd'hui : le fichier
  de sauvegarde importé (`core/backup-schema.ts`). Les contenus pédagogiques sont compilés,
  donc validés en CI et pas au chargement.
- **Chaque écran a un `h1`** : l'énoncé pendant une session, le score sur l'écran de fin. Un
  geste tactile et un raccourci clavier doublent toujours une commande visible, et leur
  indication n'apparaît que sur le type de pointeur concerné (`.touch-only`, `.pointer-only`).
- **Chaque question déclare une `concept`**, choisie dans le registre `Subject.concepts`. Une
  notion porte volontairement **plusieurs questions**, posées autrement et sur un autre code :
  c'est le fait de retomber sur un même piège sans reconnaître l'énoncé qui distingue une
  réponse apprise par cœur d'une notion comprise. Le test du catalogue refuse une notion
  inconnue, une notion sans question, et deux questions au même énoncé.
- **Les apostrophes sont des apostrophes.** Une chaîne française qui en contient s'écrit entre
  guillemets doubles (`"l'objet"`), jamais avec un souligné de remplacement : ce texte est lu
  par l'utilisateur.
- **Pas de Markdown dans les contenus.** La seule syntaxe en ligne rendue est le backtick,
  transformé en `<code>` par `RichText`. Des astérisques pour mettre en valeur s'afficheraient
  littéralement : pour une mise en valeur, employer les guillemets français, et pour une
  structure, un bloc de contenu dédié.
- **Tests co-localisés** (`*.test.ts` à côté du code). Les règles métier se testent sans DOM,
  avec `src/storage/memory` branché sur les mêmes ports que l'adaptateur IndexedDB.
- **Nommage** : fichiers en kebab-case, composants en PascalCase, un dossier par domaine.
- **Commentaires de décision** : un choix non évident porte un commentaire qui dit pourquoi et
  ce qu'il coûte. C'est la convention la plus caractéristique du projet de référence.
- **Commits** : messages courts à l'impératif. Une PR = une couche ou une intention.

### Design system

Repris de `portfolio-platform`, sans modification des valeurs : voir `src/app/globals.css`.

- **Couleurs** : near-white `#f4f3f7` / near-black `#0a0a0f`, violet électrique en **trois
  rôles** (`--color-accent` display, `--color-accent-strong` surfaces pleines,
  `--color-accent-text` petit texte), quatre encres `--color-ink-1..4` pour les sujets.
  Deux rôles ajoutés ici : `--color-success` et `--color-danger`, pour la correction.
  **Ne jamais changer une de ces valeurs sans remesurer les contrastes** : chaque rôle existe
  parce qu'aucune valeur unique ne passe AA dans tous les contextes.
- **La couleur n'est jamais le seul signal** d'une bonne ou d'une mauvaise réponse : toujours
  doublée d'une icône et d'un libellé.
- **Typographie** : Inter (corps), Fraunces (display, poids 800), JetBrains Mono (labels
  `.eyebrow`, chiffres `.numeral`). Échelle `.display-lg/md/sm` ; pas de `display-xl` ici,
  l'échelle éditoriale du portfolio écrase une interface d'application.
- **Pas de bibliothèque d'animation JS.** Le portfolio en a retiré une après qu'elle a laissé
  du contenu bloqué à `opacity: 0`. Les transitions passent par `.animate-fade-up` et des
  transitions CSS. Pas de scroll reveal ici : les écrans sont courts.
- **Composants interactifs** : le portfolio n'en a aucun, donc `Button`, `Badge` et
  `ProgressBar` sont propres à ce projet. Ils n'introduisent aucune valeur nouvelle, ils
  assemblent les tokens existants. Étendre ce petit ensemble plutôt que styler au cas par cas.

### Instructions permanentes

- **Ne jamais inventer une bonne réponse.** Une question dont la correction est fausse est pire
  que pas de question. Toute question générée doit être vérifiable, et signalée comme à relire.
- **Ne pas écrire de contenu pédagogique en masse sans me le faire valider** : je suis le seul
  à pouvoir confirmer qu'un contenu est juste et utile.
- **Les identifiants de question sont stables et définitifs** (`<sujet>.<chapitre>.<numéro>`).
  Ils entrent dans l'historique de l'utilisateur. On ne les renumérote pas, on ne les réutilise
  pas. Un changement de sens incrémente `revision`, une faute de frappe ne l'incrémente pas.
- **Pas d'authentification, pas de backend, pas de multi-utilisateur** tant que je ne le
  demande pas. Le `profileId` existe déjà partout pour rendre la migration possible : c'est
  suffisant, et il ne faut rien construire de plus en avance.
- **Ne pas ajouter de dépendance** sans raison explicite. Les seules dépendances de production
  sont `next`, `react`, `react-dom`, `zod` et `idb`.
- **Toujours lancer `pnpm typecheck`, `pnpm lint` et `pnpm test`** après un changement, et dire
  ce qui a réellement été exécuté.
- **Les polices sont embarquées** dans `src/app/fonts` et chargées par `next/font/local` : un
  build ne doit dépendre que du dépôt. Ne pas revenir à `next/font/google`, dont l'appel réseau
  a déjà fait échouer deux déploiements.
- **Le build passe par Turbopack**, et c'est mesuré : avec 150 questions, webpack met 7 min 42 s
  là où Turbopack met 5 s, pour le même commit. Si un jour le build redevient très lent,
  comparer avec `pnpm build:webpack` avant de soupçonner les contenus.
- **Ne jamais lancer la suite e2e pendant que `pnpm dev` tourne** : le `next build` de
  Playwright écrase le `.next` du serveur de développement, qui répond alors 500 partout.
  Récupération : arrêter le serveur, `rm -rf .next`, relancer.

### État d'avancement

- [x] Phase 1 — audit du projet de référence, architecture validée
- [x] Phase 2 — fondations : tooling, design system, modèles, moteur, dépôts, validation des
      contenus, deux sujets d'amorçage (JavaScript, Espagnol)
- [x] Phase 3 — écrans : choix du mode, question, correction, fin de session, persistance réelle
      dans IndexedDB, swipe en vrai ou faux
- [x] Phase 4 — gamification visible hors session : bandeau de niveau et de série sur
      l'accueil, progression sur chaque carte de sujet, page `/statistiques` (chiffres clés,
      progression par sujet, succès, historique des sessions)
- [x] Phase 5 — finitions : raccourcis clavier en session, longueur de session en préférence,
      export et import des données, passe d'accessibilité, adaptateur IndexedDB testé contre
      `fake-indexeddb`

- [x] Mise en ligne — `infra/` (image Docker, Compose, étiquettes Traefik) et déploiement
      automatique par la CI sur `revisions.alexandregiraud.tech`
- [x] Session ciblée sur les lacunes — notions fragiles (moins de 70 % sur au moins deux
      réponses), proposées sur la page du sujet et listées dans les statistiques, mode
      `review` sur `/sujets/<sujet>/lacunes`
- [x] Installation sur l'écran d'accueil — manifeste, icônes rendues par
      `pnpm icons:capture`, couleur d'habillage déclinée en clair et en sombre. Pas de
      service worker tant qu'un besoin hors ligne n'est pas exprimé.

### Déploiement

**En ligne depuis le 26 novembre 2026** sur https://revisions.alexandregiraud.tech (certificat
Let's Encrypt émis par le Traefik du VPS, déploiement automatique actif).

Même VPS et même pipeline que les deux portfolios : image Docker, Compose, étiquettes sur le
Traefik déjà en place, déploiement SSH depuis GitHub Actions à chaque push sur `main`.
Runbook complet : [`docs/deployment.md`](docs/deployment.md). Deux règles qui coûtent cher
si on les oublie :

- **Ne jamais ajouter de proxy ni lier 80/443** sur ce VPS : Traefik les occupe pour tous les
  projets, pas seulement celui-ci.
- **Une CI verte sur une PR ne garantit rien sur `main`** : un test instable y bloque le
  déploiement en silence. Vérifier le run après la fusion.

Décisions détaillées : [`docs/decisions.md`](docs/decisions.md).
Architecture détaillée : [`docs/architecture.md`](docs/architecture.md).
