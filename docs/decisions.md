# Décisions

Journal des décisions structurantes : ce qui a été choisi, pourquoi, et ce que ça coûte.
Une décision renversée n'est pas effacée, elle est datée et expliquée.

## 2026-11-26 — Application Next.js seule, pas de monorepo

Le projet de référence (`portfolio-platform`) est un monorepo pnpm + Turborepo avec `apps/web`,
`apps/api`, `packages/shared` et `packages/tsconfig`. Ce projet n'en reprend pas la structure.

`packages/shared` existe pour partager du typage entre deux runtimes ; il n'y en a qu'un ici.
Turborepo met en cache des tâches entre packages ; il n'y en a qu'un. Garder le squelette
reviendrait à payer de l'outillage pour une symétrie visuelle.

**Coût** : le jour d'un backend, il faudra déplacer `src/` dans `apps/web/` et recréer trois
fichiers de configuration. L'opération est mécanique parce que `core/` et `core/ports` sont
déjà isolés de tout framework.

**Tout le reste est repris à l'identique** : `tsconfig` strict, ESLint flat config, Prettier,
Vitest, Playwright, structure de la CI, conventions de nommage, design system.

## 2026-11-26 — Contenus en TypeScript, schémas Zod validés dans les tests

Les contenus auraient pu être des fichiers JSON validés au chargement. Ils sont des modules
TypeScript, et les schémas Zod servent de source de vérité : les types sont inférés, la
validation complète tourne dans `src/content/catalog.test.ts`.

Un contenu compilé ne peut pas changer entre le build et l'exécution : le valider à chaque
chargement de page ferait payer à l'utilisateur la vérification d'une chose déjà figée. Les
mêmes schémas resserviront tels quels si les contenus passent un jour par une API, où la
validation au runtime devient obligatoire.

**Coût** : les contenus grossissent le bundle. À quelques centaines de questions, il faudra
charger chaque sujet en import dynamique. Le découpage par dossier le permet déjà.

## 2026-11-26 — IndexedDB via `idb`, seule dépendance ajoutée au stack

`localStorage` aurait suffi au début, mais le volume n'est pas borné (une ligne par réponse),
il faut des index, et surtout un mécanisme de migration. IndexedDB fournit les trois.

La bibliothèque `idb` (1,3 ko) est la seule dépendance qui n'existe dans aucun des deux
portfolios. Elle promisifie les requêtes et surveille la fin réelle des transactions, ce qui
supprime la classe de bugs la plus courante d'IndexedDB. L'alternative était un wrapper maison
d'environ 80 lignes, à écrire et à tester.

## 2026-11-26 — Unions discriminées pour les questions et les blocs de contenu

Deux formats existent (QCM, vrai/faux) et deux suffisent au MVP. Le choix structurant est que
le moteur ne les connaît qu'à travers un `switch` exhaustif terminé par `const exhaustive:
never`. Ajouter un format casse la compilation exactement aux endroits à compléter.

Même mécanisme pour les corrections, qui sont des suites de blocs typés et non des chaînes.
Un bloc `table` ou `code` dans une explication ne demande aucun pipeline Markdown.

**Exception technique** : `tableBlockSchema` ne porte pas de `.refine` pour vérifier que
chaque ligne a autant de cellules que d'en-têtes, parce qu'un schéma affiné devient un
`ZodEffects` que `z.discriminatedUnion` refuse. L'invariant est vérifié dans le test du
catalogue, ce qui le détecte au même moment.

## 2026-11-26 — Règles métier pures, temps et hasard injectés

Aucune fonction de `core/` n'appelle `Date.now()`, `Math.random()` ou `crypto.randomUUID()`.
L'horodatage, le générateur aléatoire et le générateur d'identifiants sont passés en paramètre.

C'est ce qui permet de tester une session complète, la série sur plusieurs jours et le tirage
des questions sans faux timers, sans DOM et sans navigateur. Les 82 tests de la phase 2
tournent en moins d'une seconde pour cette raison.

**Coût** : les appelants doivent fournir ces valeurs, donc `features/` porte un peu de
plomberie que l'UI ne voit pas.

## 2026-11-26 — Un seul service de cas d'usage

`core/progress-service.ts` enchaîne enregistrement des réponses, XP, niveau, série et succès.
Il aurait pu être découpé en un service par agrégat. Il n'y a qu'un enchaînement métier dans
ce produit, et le découper rendrait le flux plus difficile à suivre sans rien isoler de plus.

**Limite assumée** : les écritures ne sont pas atomiques entre les dépôts. Les réponses sont
écrites en premier, donc une panne en cours de clôture coûte au pire les XP d'une session.

## 2026-11-26 — Design system repris sans modification, deux rôles ajoutés

Les tokens de `portfolio-platform` sont copiés tels quels, ratios de contraste compris. Deux
rôles sont ajoutés, qui n'existaient pas sur un site vitrine : `--color-success` et
`--color-danger`. Chaque valeur fait double emploi, remplie avec son `-fg` et en petit texte
sur le fond, ce qui évite d'en définir quatre. Ratios mesurés : 6,55:1 et 5,92:1 avec du blanc
en clair, 10,25:1 et 7,04:1 sur le fond sombre.

La couleur n'est jamais le seul signal d'une correction : icône et libellé l'accompagnent
toujours.

**Ce qui n'est pas repris** : l'échelle `display-xl` et le scroll reveal
(`animation-timeline: view()`). Les deux sont faits pour une page éditoriale longue ; une
session de quiz est une succession d'écrans courts.

**Ce qui est ajouté** : `Button`, `Badge` et `ProgressBar`. Le portfolio n'a aucun composant
interactif, ses boutons sont des classes écrites sur place. Une application en pose trop pour
s'en tenir là. Ces composants n'inventent aucune valeur, ils assemblent les tokens.

## 2026-11-26 — Pas de coloration syntaxique dans les blocs de code

Même choix que `portfolio-dev` : colorer une dizaine de lignes ne vaut pas d'embarquer un
analyseur et un thème chez chaque visiteur. Le `<pre>` reste sélectionnable, copiable et
lisible sans CSS.

À réexaminer si les extraits s'allongent : la bonne réponse serait alors Shiki au rendu
serveur, qui n'envoie aucun JavaScript au client, pas une bibliothèque de coloration cliente.

## 2026-11-26 — Répondre vaut valider, sans étape de confirmation

Dans les deux modes, choisir une réponse la soumet. Pas de bouton « valider » : il doublerait
chaque question d'un geste pour un gain nul, puisqu'il n'y a rien à composer avant d'envoyer.
Le verrou est posé à deux endroits, dans le réducteur (une deuxième action `answer` est
ignorée) et dans l'interface (les boutons passent en `disabled`), pour qu'un double clic ou un
swipe suivi d'un clic ne puissent pas compter deux fois.

Conséquence assumée : on ne peut pas changer d'avis. C'est voulu dans un outil de révision,
où le but est de mesurer ce qu'on sait, pas d'optimiser un score.

## 2026-11-26 — Swipe écrit à la main, en doublure des boutons

Les Pointer Events couvrent souris, tactile et stylet avec une seule API, pour une quarantaine
de lignes : une bibliothèque de swipe serait une dépendance pour moins que ça. Deux garde-fous
qui font toute la différence à l'usage : `touch-action: pan-y` laisse passer le défilement
vertical, et le geste n'est reconnu comme horizontal que si le déplacement en x dépasse celui
en y, pour qu'un scroll oblique ne valide pas une réponse.

Les boutons Vrai et Faux restent affichés en permanence, et l'indication de glissement n'est
visible que sur un pointeur grossier (`@media (hover: none) and (pointer: coarse)`) : sur un
portable avec souris, c'est une consigne qui ne correspond à rien.

## 2026-11-26 — Le résumé s'affiche avant la fin de l'écriture

L'écran de fin apparaît dès la dernière question passée, et le bloc d'XP se remplit quand la
clôture est écrite. Bloquer l'affichage sur une écriture locale de quelques millisecondes
n'apporterait rien, et si elle échoue le résumé reste juste : seule la progression est perdue,
et l'écran le dit.

À retenir pour les tests : attendre « Session terminée » ne garantit pas que la base est
écrite. Le test e2e attend le bloc d'XP, qui lui en dépend.

## 2026-11-26 — Une seule lecture de la progression par page

`loadProgress` construit un instantané complet (profil, niveau, série, statistiques, maîtrise,
succès, historique) en un passage, et un contexte client le partage. Sans lui, chaque carte de
sujet ouvrirait sa propre transaction IndexedDB pour afficher trois chiffres.

Conséquence : les écrans qui montrent la progression sont des composants bêtes qui reçoivent
l'instantané en propriété, donc testables sans stockage. Seuls trois composants connaissent le
contexte.

## 2026-11-26 — Ce qui n'existe pas encore ne s'affiche pas

Le bandeau de niveau ne paraît qu'une fois une question traitée, et la page de statistiques
affiche une invitation plutôt qu'un écran de zéros. Un niveau 1 à zéro XP et une série à zéro,
le premier jour, annoncent un échec avant même d'avoir commencé.

À l'inverse, les succès verrouillés restent visibles avec leur description : un badge caché ne
motive personne, et la description dit ce qu'il reste à faire.

## 2026-11-26 — Les barres de progression sont toutes de la même couleur

Chaque sujet a son encre, qui l'identifie sur sa vignette. Les barres, elles, restent sur
l'accent : leur longueur encode une quantité, et repeindre chacune de l'encre de son sujet
ferait croire que la couleur dit quelque chose de plus. Le sujet est déjà nommé à côté.

Même raison pour les chiffres de la page de statistiques : ils portent une couleur de texte,
jamais une couleur de donnée.

## 2026-11-26 — « Réussies » compte des questions, pas des réponses

La progression d'un sujet est le nombre de questions distinctes réussies au moins une fois,
rapporté au total du sujet. Revoir trois fois la même question ne fait pas avancer la
connaissance du sujet, alors que le taux de bonnes réponses, affiché à côté, dit autre chose :
la régularité. Les deux chiffres cohabitent parce qu'ils ne répondent pas à la même question.

## 2026-11-26 — Raccourcis clavier, annoncés seulement là où il y a un clavier

`1` à `4` (ou `a` à `d`) répondent à un QCM, `v` et `f` à une affirmation, `Entrée` passe à la
suite. Réviser au clavier change la nature de l'exercice : on enchaîne sans quitter l'énoncé
des yeux. Les combinaisons avec Ctrl, Alt ou Cmd sont laissées au navigateur, et les frappes
dans un champ de saisie sont ignorées, pour le jour où un format à réponse libre existera.

L'indication des touches n'apparaît que sous `(hover: hover) and (pointer: fine)`, exactement
comme l'indication de glissement n'apparaît que sur un pointeur grossier. Annoncer des touches
à quelqu'un qui n'a pas de clavier est du bruit.

## 2026-11-26 — La longueur de session est une préférence, pas une option d'URL

Cinq, dix ou vingt questions, choisi sur l'écran du sujet et enregistré dans le même stockage
que le reste. La session lit la préférence au démarrage, donc elle attend un aller-retour avec
IndexedDB avant d'afficher la première question : c'est quelques millisecondes, et cela évite
de trimballer la valeur dans l'URL ou dans un état partagé entre écrans.

Si le stockage est inaccessible, la session a lieu quand même avec la valeur par défaut. On ne
refuse pas de réviser parce qu'une préférence est illisible.

## 2026-11-26 — Export et import en JSON, validés par Zod

Toute la progression vit dans un seul navigateur : sans export, vider son cache l'efface sans
recours. Un fichier JSON lisible est la forme la plus simple qui tienne cette promesse, et il
resservira le jour où un compte en ligne existera.

C'est la **seule frontière de l'application où des données arrivent de l'extérieur**, donc le
seul endroit où Zod s'exécute au runtime. Un fichier qui n'a ni `schemaVersion` ni `profile`
reçoit un message générique (« ce n'est pas une sauvegarde ») plutôt qu'un champ manquant :
la personne s'est trompée de fichier, pas de contenu. Une sauvegarde d'une version de schéma
plus récente est refusée par le dépôt.

L'import **remplace** les enregistrements de même identifiant et conserve les autres, ce qui
est dit dans l'interface avant le clic.

## 2026-11-26 — Le bloc de sauvegarde vit hors des branches de la page

Trouvé par le test e2e : rendu dans chaque branche (page vide / page remplie), le composant
était démonté au moment où un import réussi remplissait la page, et son message de
confirmation disparaissait aussitôt affiché. Il est maintenant rendu à la même position de
l'arbre dans les deux cas, ce qui lui conserve son état.

## 2026-11-26 — Cas limites connus et assumés

- **Quitter une session en cours ne garde rien.** Les réponses sont écrites à la clôture, en
  un lot. Les persister une par une compliquerait le moteur pour un cas rare dans des sessions
  de cinq à vingt questions. À revoir si les sessions s'allongent.
- **Deux onglets ouverts peuvent se marcher dessus** sur les XP du profil : la dernière
  écriture gagne. L'historique des réponses, lui, est additif et ne se perd pas.
- **Les écritures de fin de session ne sont pas atomiques entre les magasins** (voir plus
  haut) : les réponses passent en premier.

## 2026-11-30 — La session ciblée se juge sur les notions, pas sur les questions

Une notion est fragile quand elle a reçu **au moins deux réponses** et que **moins de 70 %**
sont justes. Deux garde-fous plutôt qu'un seuil sec : une erreur isolée peut être une faute
d'inattention, et juger sur une seule réponse ferait remonter n'importe quoi. Le classement
prend d'abord le taux le plus bas, puis la notion la plus travaillée.

Le jugement porte sur la notion et non sur la question, parce que c'est tout l'intérêt d'avoir
plusieurs questions par notion : rater deux fois le même piège sous deux habillages différents
veut dire quelque chose, rater deux fois la même question peut vouloir dire qu'on ne l'a pas
lue.

**`review` est un troisième mode de révision**, pas un troisième format : il ne filtre pas sur
le format, puisqu'il s'agit de reprendre une notion sous toutes les formes où elle a été
posée. Il ne figure pas parmi les cartes de l'écran 2, parce qu'on n'y entre pas par choix mais
parce que des notions sont fragiles ; son adresse est `/sujets/<sujet>/lacunes`.

**La session reste dans un sujet.** Une session inter-sujets demanderait de changer
`SessionRecord.subjectId`, donc l'historique et les statistiques par sujet, pour un gain
discutable : réviser du Node et de l'espagnol dans la même session n'a pas de sens pédagogique.
La page de statistiques liste en revanche les notions fragiles **tous sujets confondus**, et
chacune mène à la session de son sujet.

**La proposition se cache quand elle est vide.** Un bouton « révise tes lacunes » affiché en
permanence, et sans contenu une fois sur deux, cesse d'être lu. Elle nomme aussi les notions
concernées : une proposition qui dit ce qu'elle contient s'accepte ou se refuse en connaissance
de cause.

## 2026-11-30 — Les polices sont embarquées

`next/font/google` télécharge les fichiers de polices **pendant le build**. Deux fois en quatre
jours, cet appel réseau a fait échouer un job d'intégration continue alors que le même commit
passait dans un autre job quelques minutes plus tôt, sous deux formes selon le bundler :

- webpack : `TypeError: Cannot read properties of null (reading '1')`
- Turbopack : `NextFontGoogleFontFileReplacer ... failed`

Le remède était de relancer le job, mais une CI rouge sur `main` saute le déploiement en
silence : la production restait sur la version précédente pour une raison qui n'était pas dans
le code.

Les quatre fichiers (Inter, Fraunces droit et italique, JetBrains Mono), sous-ensemble latin,
vivent donc dans `src/app/fonts` et passent par `next/font/local`. Ce sont exactement ceux qui
étaient servis jusqu'ici, et Next les traite de la même façon : nom haché, préchargement, cache
immuable.

**Coût** : environ 350 ko dans le dépôt, et une mise à jour de police devient un geste manuel.
**Gain** : le build ne dépend plus que du dépôt.

## 2026-11-30 — Le build passe à Turbopack

Mesuré sur le même commit, avec 150 questions au catalogue :

| Bundler                              | Compilation    |
| ------------------------------------ | -------------- |
| webpack (`next build`)               | **7 min 42 s** |
| Turbopack (`next build --turbopack`) | **5,3 s**      |

Avec 22 questions, webpack prenait 11 s : le coût n'est donc pas proportionnel au volume, il
explose. Le catalogue entier arrive dans un seul graphe de modules côté client, et c'est là que
webpack s'effondre. Turbopack compile la même chose sans sourciller.

Le script `build` emploie donc `--turbopack`, en développement comme en intégration continue et
dans l'image Docker : un seul bundler partout, pas de divergence entre ce qui est testé et ce
qui est déployé. `pnpm build:webpack` reste disponible pour comparer en cas de doute.

**Ce que cela décale** : le découpage des contenus par sujet en imports dynamiques, prévu
« à quelques centaines de questions », n'est plus urgent pour le temps de compilation. Il le
redeviendra pour le **poids transmis** : la route de session pèse 65,8 ko de contenus, et tout
le catalogue descend chez l'utilisateur même s'il ne révise qu'un sujet.

## 2026-11-26 — Contenus d'amorçage à relire

Les deux sujets livrés en phase 2 (JavaScript, 16 questions ; Espagnol, 6 questions) existent
pour valider le moteur de bout en bout avec les deux formats et deux catégories. Ils ont été
rédigés avec le code, pas apportés par une source de référence.

**Ils doivent être relus avant d'être considérés comme du contenu de production.** Une
correction fausse dans une application de révision apprend l'erreur : c'est le risque produit
principal, et aucune architecture ne le couvre.
