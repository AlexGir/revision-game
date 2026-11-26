# Architecture

## Vue d'ensemble

Application web personnelle de révision : des sessions courtes de quiz et de vrai/faux, sur
des sujets ajoutables sans toucher au moteur. Mono-utilisateur, sans serveur, les données de
progression restent dans le navigateur.

Deux familles de données, traitées différemment :

1. **Les contenus pédagogiques** sont statiques, versionnés avec le code, compilés dans le
   bundle.
2. **Les données utilisateur** sont dynamiques, locales à l'appareil, dans IndexedDB.

## Structure

```
revisionGame/
├─ src/
│  ├─ app/            Routes App Router
│  ├─ components/     UI React (ui/ = primitives, puis un dossier par domaine)
│  ├─ features/       Pont UI ↔ core : hooks, providers
│  ├─ core/           Règles métier pures
│  │  ├─ quiz/        correction, sélection, état de session
│  │  ├─ gamification/ XP, niveaux, série, succès
│  │  ├─ stats/       agrégation
│  │  └─ ports/       interfaces des dépôts
│  ├─ content/        schémas Zod, types, catalogue, sujets
│  └─ storage/        adaptateurs : idb/, memory/, contenu statique
├─ e2e/               Playwright
└─ docs/
```

### Règles de dépendance

```
app / components  →  features  →  core  →  core/ports
                                    ↑          ↑
                            content |          | storage (implémente)
```

- `core/` et `content/` ne dépendent d'aucun framework ni d'aucun stockage. Une règle ESLint
  (`no-restricted-imports`) fait échouer le lint si la frontière est franchie, ce qui est la
  seule garantie qui tienne dans le temps.
- `core/` ne connaît la persistance que par les interfaces de `core/ports/repositories.ts`.
- `storage/` implémente ces interfaces et peut, lui, importer `core` et `content`.
- Les composants ne touchent jamais au stockage directement.

## Choix techniques et compromis

| Choix                                           | Raison                                                                                                          | Compromis assumé                                                                           |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Application Next.js seule** (pas de monorepo) | Aucun serveur dans le MVP : rien à partager entre deux runtimes, et Turborepo ne cache rien sur un seul package | Rupture avec le squelette des deux portfolios ; une migration à faire le jour d'un backend |
| **Contenus en modules TypeScript**              | Typage à la compilation, zéro requête, zéro parsing au runtime                                                  | Le contenu grossit le bundle : il faudra découper par sujet en imports dynamiques          |
| **Zod en source de vérité, validé en test**     | Une seule définition pour les types et la validation ; erreurs détectées en CI                                  | La validation ne protège pas d'un contenu injecté à chaud, ce qui n'existe pas ici         |
| **IndexedDB via `idb`**                         | Volume non borné, index, et un mécanisme de migration natif (`onupgradeneeded`)                                 | Une dépendance de plus (1,3 ko) et une API asynchrone, donc des états de chargement        |
| **Ports de dépôts**                             | Le backend futur se branche en remplaçant un adaptateur, sans toucher aux règles                                | Une indirection supplémentaire entre l'UI et le stockage                                   |
| **Un seul service de cas d'usage**              | Il n'y a qu'un enchaînement métier (clôturer une session) ; en découper six le rendrait illisible               | Ce fichier grossira si d'autres cas d'usage composites apparaissent                        |
| **`useReducer` plutôt qu'une librairie d'état** | L'état d'une session tient dans un objet, et le réducteur est déjà pur et testé à part                          | Un état partagé entre écrans demanderait un contexte, à écrire le moment venu              |

## Modèle de contenu

Deux unions discriminées portent toute l'extensibilité du produit.

**Les formats de question** (`content/schemas.ts`) : `multiple-choice` (tuple de quatre
propositions, une seule correcte) et `true-false`. Ajouter « réponses multiples », « texte à
trous » ou « remise en ordre » consiste à ajouter un membre à l'union, une branche dans
`grade()` et une dans le composant de question. Le `switch` exhaustif terminé par un
`const exhaustive: never` fait apparaître ces deux endroits à la compilation.

**Les blocs de contenu** : une correction n'est pas une chaîne, c'est une suite de blocs
(`paragraph`, `heading`, `list`, `code`, `table`, `callout`, `link`, `image`). Le même
mécanisme s'applique.

**Identifiants** : `<sujet>.<chapitre>.<numéro>`, stables à vie, vérifiés par un test. Chaque
question porte une `revision`, incrémentée quand son sens change. L'historique garde la
révision à laquelle l'utilisateur a répondu, ce qui permettra de distinguer un échec réel d'un
contenu modifié depuis, le jour de la répétition espacée.

## Modèle de données utilisateur

Toutes les tables portent un `profileId`, qui vaut `'local'`. C'est la seule concession faite
au multi-utilisateur : pas d'authentification, pas de serveur, pas d'abstraction en plus, mais
une clé déjà en place partout.

| Magasin IndexedDB | Clé                          | Index                              |
| ----------------- | ---------------------------- | ---------------------------------- |
| `profiles`        | `id`                         | —                                  |
| `preferences`     | `profileId`                  | —                                  |
| `sessions`        | `id`                         | `by-profile`, `by-profile-ended`   |
| `attempts`        | `id`                         | `by-profile`, `by-profile-subject` |
| `achievements`    | `[profileId, achievementId]` | `by-profile`                       |

Rien n'est stocké sous forme agrégée : le niveau se recalcule depuis les XP, les statistiques
depuis les réponses. Un compteur dénormalisé finit toujours par mentir après une migration ou
un import.

**Migrations** : `SCHEMA_VERSION` dans `storage/idb/db.ts`, et un `case` par version dans
`upgrade()`, sans `break`, pour qu'un navigateur en retard traverse toutes les étapes.

**Limite connue** : la clôture d'une session écrit dans quatre magasins sans transaction
unique. Les réponses, la donnée précieuse, sont écrites en premier. Une panne en cours peut
coûter les XP d'une session, jamais l'historique.

## Gamification

Les règles vivent dans `core/gamification/` et nulle part ailleurs.

- **XP** : 10 par bonne réponse, 20 pour la session terminée, 25 de sans-faute, 15 pour la
  première session du jour. La fonction renvoie le détail ligne par ligne, pour que l'écran de
  fin puisse montrer pourquoi.
- **Niveaux** : dérivés des XP. Le niveau 2 coûte 100 XP, chaque palier suivant 50 de plus.
- **Série** : calculée sur des jours **locaux** au format `YYYY-MM-DD`, jamais sur des
  timestamps UTC (une session à 23 h tomberait le lendemain), et le jour précédent est calculé
  depuis midi pour ne pas trébucher sur un changement d'heure.
- **Succès** : une liste déclarative. Ajouter un badge, c'est ajouter une entrée.

## Lecture de la progression

`core/progress-snapshot.ts` est le pendant en lecture de `core/progress-service.ts` :
`loadProgress` construit en un passage le profil, le niveau, la série affichable, les
statistiques, la maîtrise par sujet, les succès débloqués et les dernières sessions.

Côté interface, `features/progress-context.tsx` le charge une fois par page et le partage.
Trois composants seulement connaissent ce contexte (la ligne de progression d'une carte, le
bandeau de l'accueil, la page de statistiques) ; tous les autres reçoivent l'instantané en
propriété, ce qui les rend testables sans stockage.

Le rendu serveur ignore tout de ces données, qui n'existent que dans le navigateur : les
pages restent statiques et les îlots clients se remplissent après le montage.

## Évolutions prévues et non construites

Les modèles les permettent, le code ne les anticipe pas :

- Filtres par chapitre et par difficulté : déjà dans `QuestionFilter` et `selectQuestions`.
- Répétition espacée et pondération : l'historique porte `questionId`, `questionRevision` et
  `answeredAt`, ce qui suffit à calculer un score par question le jour venu.
- Multi-utilisateur : remplacer `'local'` et l'adaptateur IndexedDB par un adaptateur HTTP.
- Nouveaux formats de question et nouveaux blocs de contenu : une branche à ajouter.
