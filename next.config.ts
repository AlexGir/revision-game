import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  typedRoutes: true,
  // Le lint tourne séparément (`pnpm lint`) avec la flat config du depot.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
