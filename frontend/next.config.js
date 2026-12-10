/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  allowedDevOrigins: [
    '**.run.app',
    '**.googlers.com',
    '**.google.com',
    '**.localhost',
    'localhost',
    '127.0.0.1',
  ],
  experimental: {
    ...(process.env.NODE_ENV === 'development' ? { allowDevelopmentBuild: true } : {}),
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  typescript: {
    // Type checking is done separately via `npm run typecheck` (tsc --noEmit).
    ignoreBuildErrors: true,
  },
  // Ensure Font Awesome packages are transpiled correctly
  transpilePackages: [
    '@fortawesome/fontawesome-svg-core',
    '@fortawesome/free-solid-svg-icons',
    '@fortawesome/free-regular-svg-icons',
    '@fortawesome/react-fontawesome',
  ],
};

module.exports = nextConfig;
