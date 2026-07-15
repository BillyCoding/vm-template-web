import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  reactStrictMode: false,
  output: 'standalone',
  basePath: '/vm-template-web',
};

export default nextConfig;
