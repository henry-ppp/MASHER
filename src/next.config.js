/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimize font loading
  experimental: {
    optimizeFonts: true,
  },
  // Reduce development warnings
  onDemandEntries: {
    // Period (in ms) where the server will keep pages in the buffer
    maxInactiveAge: 25 * 1000,
    // Number of pages that should be kept simultaneously without being disposed
    pagesBufferLength: 2,
  },
  // Optimize images and static assets
  images: {
    domains: [],
    unoptimized: false,
  },
  // Reduce console noise in development
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      // Suppress some development warnings
      config.infrastructureLogging = {
        level: 'error',
      };
    }
    return config;
  },
}

module.exports = nextConfig 