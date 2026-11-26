# Déploiement

> **En production depuis le 26 novembre 2026** : `https://revisions.alexandregiraud.tech`,
> dépôt cloné dans `/opt/revision-game`, secrets et `DEPLOY_ENABLED` posés, certificat
> Let's Encrypt délivré. Les sections ci-dessous restent le runbook de référence, pour une
> réinstallation ou un diagnostic.

Cible : le VPS Hostinger qui héberge déjà `alexandregiraud.tech`, `dev.alexandregiraud.tech` et
`analytics.alexandregiraud.tech`. Ce stack s'y ajoute sans rien déplacer.

> Ce VPS est **partagé**. Un Traefik (`network_mode: host`, découverte par étiquettes Docker,
> résolveur de certificats `letsencrypt`) occupe déjà les ports 80 et 443 pour tout le monde.
> Ne jamais y ajouter un second proxy ni lier 80/443 depuis ce stack : cela casserait la
> production des autres projets, pas seulement celle-ci.

L'application est **sans serveur applicatif et sans base** : un seul conteneur Next.js, et
toute la progression dans le navigateur de l'utilisateur. Il n'y a donc ni variable
d'environnement à renseigner, ni volume à sauvegarder côté serveur.

## 1. DNS

Un enregistrement A chez le registrar du domaine :

| Nom         | Type | Valeur      |
| ----------- | ---- | ----------- |
| `revisions` | A    | l'IP du VPS |

À vérifier avant d'aller plus loin, sinon l'émission du certificat échouera :

```bash
dig +short revisions.alexandregiraud.tech
```

## 2. Premier déploiement sur le VPS

```bash
ssh root@<ip>
cd /opt
git clone https://github.com/AlexGir/revision-game.git
cd revision-game
docker compose -f infra/compose.prod.yaml up -d --build
```

Le chemin `/opt/revision-game` est celui qu'attend le job `deploy` de la CI : ne pas le
renommer sans changer le workflow.

Vérifications :

```bash
docker compose -f infra/compose.prod.yaml ps
curl -sI https://revisions.alexandregiraud.tech | head -1
```

Si Traefik ne route pas et que ses journaux montrent
`Cannot connect to the Docker daemon at unix:///var/run/docker.sock`, le problème n'est pas
dans ce stack : c'est une socket périmée côté hôte, qui casse aussi les autres sites.
Correctif : `docker restart traefik-traefik-1`.

## 3. Déploiement automatique

Le job `deploy` de `.github/workflows/ci.yml` se connecte en SSH et relance le stack après
chaque push sur `main`, une fois `verify`, `e2e` et `docker-build` au vert. Il reste inactif
tant que la variable de dépôt n'est pas posée.

Sur le dépôt GitHub, à configurer une fois :

| Nom                 | Type     | Valeur                                 |
| ------------------- | -------- | -------------------------------------- |
| `HOSTINGER_HOST`    | secret   | l'IP du VPS                            |
| `HOSTINGER_USER`    | secret   | `root`                                 |
| `HOSTINGER_SSH_KEY` | secret   | la clé privée de déploiement (ed25519) |
| `DEPLOY_ENABLED`    | variable | `true`                                 |

La paire de clés utilisée par les deux autres dépôts convient : sa moitié publique est déjà
dans `authorized_keys` du VPS. En ligne de commande, depuis le poste de travail :

```powershell
gh secret set HOSTINGER_SSH_KEY --repo AlexGir/revision-game < $HOME\.ssh\portfolio_deploy_key
```

**Une CI verte sur une pull request ne garantit rien sur `main`** : un test instable y bloque
le déploiement en silence, et la production reste alors sur la version précédente. Après une
fusion, vérifier le run plutôt que de supposer qu'il a eu lieu.

## 4. Mettre à jour les contenus

Ajouter des questions est un push comme un autre : la CI valide le catalogue (identifiants
uniques, quatre propositions par QCM, une correction par question), reconstruit l'image et
redéploie. Aucune intervention sur le serveur.

Les identifiants de question entrant dans l'historique des utilisateurs, ne jamais les
renuméroter : voir `CLAUDE.md`.

## 5. Ce qui n'est volontairement pas déployé

- **Pas de mesure d'audience.** L'Umami du VPS sert les deux portfolios, qui ont des
  visiteurs. Cette application en a un seul, et c'est son auteur.
- **Pas de base de données.** La progression vit dans IndexedDB, côté navigateur. La
  sauvegarder relève de l'export JSON de la page `/statistiques`, pas du serveur.
