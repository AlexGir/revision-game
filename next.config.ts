import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  typedRoutes: true,
  // Serveur autonome pour l'image Docker (voir infra/docker/web.Dockerfile).
  // Seule l'image en a besoin, et sa production échoue sur Windows + pnpm
  // (EPERM sur un lien symbolique), donc le build e2e s'en passe : sans cela
  // la suite ne pourrait pas tourner en local.
  output: process.env.NEXT_OUTPUT_STANDALONE === 'false' ? undefined : 'standalone',
  // Le lint tourne séparément (`pnpm lint`) avec la flat config du dépôt.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
