# syntax=docker/dockerfile:1
# Contexte de build = racine du dépôt :
#   docker build -f infra/docker/web.Dockerfile .
#
# Pas d'étape `turbo prune` comme sur les deux portfolios : ce dépôt est une
# application unique, il n'y a pas de graphe de workspaces à élaguer.

FROM node:22-alpine AS base
RUN corepack enable

# ---- Dépendances et build ----------------------------------------------------
FROM base AS installer
WORKDIR /app
RUN apk add --no-cache libc6-compat

# Les dépendances d'abord : cette couche est mise en cache tant que le
# manifeste et le lockfile ne changent pas, ce qui évite de réinstaller à
# chaque modification de contenu.
COPY package.json pnpm-lock.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

COPY . .

# `next/font` va chercher les CSS de polices pendant le build. Cet appel
# réseau a déjà échoué dans une image alors que le même build passait en CI
# quelques minutes plus tôt : devant une erreur `next/font`, relancer le job
# avant de chercher une cause dans le code.
RUN pnpm build

# ---- Image d'exécution (sortie standalone de Next) ---------------------------
FROM base AS runner
WORKDIR /app
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 webuser

# `output: 'standalone'` produit un serveur autonome : seules ces trois copies
# sont nécessaires, et `node_modules` n'est pas embarqué entier.
COPY --from=installer --chown=webuser:nodejs /app/.next/standalone ./
COPY --from=installer --chown=webuser:nodejs /app/.next/static ./.next/static
COPY --from=installer --chown=webuser:nodejs /app/public ./public

USER webuser
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
EXPOSE 3000

CMD ["node", "server.js"]
