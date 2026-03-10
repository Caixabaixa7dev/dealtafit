/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sistemawbuy.com.br',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      }
    ],
  },
  async rewrites() {
    return [
      {
        source: '/lancamentos',
        destination: '/categoria/lancamentos',
      },
      {
        source: '/colecoes',
        destination: '/categoria/colecoes',
      },
      {
        source: '/conjunto-de-calca',
        destination: '/categoria/conjunto-de-calca',
      },
      {
        source: '/conjunto-de-short',
        destination: '/categoria/conjunto-de-short',
      },
      {
        source: '/avulsos',
        destination: '/categoria/avulsos',
      }
    ];
  },
};

export default nextConfig;
