/** @type {import('next').NextConfig} */

const nextConfig = {
  // 🔥 Static Export - cPanel ke liye ye sabse important hai
  output: 'export',
  
  // 🖼️ Images ka setup
  images: {
    unoptimized: true,  // cPanel ke liye zaroori
    domains: ['localhost', 'repo.zeepi.io'],
  },
  
  // 📁 Build output folder
  distDir: 'out',
  
  // 🔗 URL structure
  trailingSlash: true,  // /about/ instead of /about
  
  // 🧹 Clean URLs
  skipTrailingSlashRedirect: true,
  
  // ⚡ Performance optimizations
  swcMinify: true,  // Faster minification
  
  // 🔧 Compiler options
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',  // Remove console.log in production
  },
  
  // 📦 Bundle optimization
  poweredByHeader: false,  // Remove X-Powered-By header
  generateEtags: true,     // Generate ETags for caching
  
  // 🔒 Security headers (optional)
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ]
  },
  
  // 🔄 Redirects (agar chahiye toh)
  // async redirects() {
  //   return [
  //     {
  //       source: '/old-path',
  //       destination: '/new-path',
  //       permanent: true,
  //     },
  //   ]
  // },
  
  // 🌐 Environment variables ko expose karna (agar chahiye)
  // env: {
  //   CUSTOM_KEY: process.env.CUSTOM_KEY,
  // },
  
  // 📦 Webpack configuration (advanced, zaroorat nahi abhi)
  // webpack: (config, { isServer }) => {
  //   return config
  // },
}

module.exports = nextConfig