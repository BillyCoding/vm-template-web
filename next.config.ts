import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  reactStrictMode: false,
  output: 'standalone',
  basePath: '/{{PROJECT_NAME}}',
};

export default nextConfig;
