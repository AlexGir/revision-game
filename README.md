# Révisions

Application web personnelle de révision : des sessions courtes de quiz et de vrai/faux, sur
des sujets techniques et non techniques. Mono-utilisateur, sans compte ni serveur, les données
de progression restent dans le navigateur.

## Démarrer

```bash
pnpm install
pnpm dev     # http://localhost:3200
```

| Commande         | Effet                    |
| ---------------- | ------------------------ |
| `pnpm dev`       | Développement, port 3200 |
| `pnpm test`      | Vitest                   |
| `pnpm typecheck` | `tsc --noEmit`           |
| `pnpm lint`      | ESLint                   |
| `pnpm build`     | Build de production      |
| `pnpm e2e`       | Playwright, port 3300    |

## Ajouter un sujet

1. Créer `src/content/subjects/<sujet>/subject.ts` avec ses métadonnées.
2. Ajouter un fichier par chapitre, exportant un `Chapter`.
3. Importer le sujet dans `src/content/catalog.ts`.
4. `pnpm test` : le test du catalogue vérifie la structure, les identifiants, les quatre
   propositions des QCM et la présence d'une correction.

Aucune modification du moteur de révision n'est nécessaire.

## Sauvegarder sa progression

Les réponses, les XP, la série et les succès vivent dans IndexedDB, dans **ce navigateur
uniquement**. La page `/statistiques` permet d'exporter le tout en JSON et de le réimporter,
avant de vider son cache ou de changer d'appareil.

## En ligne

`https://revisions.alexandregiraud.tech`, sur le même VPS et avec le même pipeline que les
deux portfolios : image Docker, Compose, étiquettes Traefik, déploiement SSH depuis GitHub
Actions à chaque push sur `main`. Runbook : [`docs/deployment.md`](docs/deployment.md).

## Documentation

- [`CLAUDE.md`](CLAUDE.md) : conventions et instructions permanentes.
- [`docs/architecture.md`](docs/architecture.md) : couches, modèles, stockage.
- [`docs/decisions.md`](docs/decisions.md) : décisions structurantes et compromis.
