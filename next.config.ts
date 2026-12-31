import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Enable experimental features for better performance
  experimental: {
    // Optimize package imports for better tree-shaking
    optimizePackageImports: ['three', '@react-three/drei', '@react-three/fiber', 'motion', 'gsap'],
  },

  // Image optimization configuration
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      // Add any external image sources here
    ],
    // 2560 and 3072 fill the gap above 2048: without them a large 2x screen
    // jumps straight to the 3840 file for every wide image.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2560, 3072, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Transpile three.js packages for better compatibility
  transpilePackages: ['three'],

  // Enable strict mode for better development experience
  reactStrictMode: true,

  // Compiler options for production
  compiler: {
    // Remove console.log in production
    removeConsole: process.env.NODE_ENV === 'production',
  },

  // Headers for security and performance
  async redirects(){
    return [
      {
        source:'/:path*',
        has:[{type:'host',value:'neuvo-website-three.vercel.app'}],
        destination:'https://neuvohaus.com/:path*',
        permanent:true,
      },
      {source:'/privacypolicy',destination:'/privacy',permanent:true},
      {source:'/privacy-policy',destination:'/privacy',permanent:true},
      {source:'/termsandconditions',destination:'/terms',permanent:true},
      {source:'/terms-and-conditions',destination:'/terms',permanent:true},
    ]
  },
  async headers() {
    return [
      ...['/hero-scene/ivory-bird-relief.png','/hero-scene/ivory-bird-relief.lossless.2ddd3246b681.png','/hero-scene/white-flower-relief.png','/hero-scene/floral-background.png','/models/:path*'].map(source=>({source,headers:[{key:'Cache-Control',value:'public, max-age=3600, stale-while-revalidate=86400'}]})),
      { source:'/hero-scene/ivory-bird-relief.lossless.0da7626b6719.webp', headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}] },
      { source:'/:path*', has:[{type:'query',key:'studio-preview'}], headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}] },
      { source:'/admin/:path*', headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}] },
      { source:'/api/:path*', headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}] },
      { source:'/hero-scene/index.html', headers:[{key:'X-Robots-Tag',value:'noindex'}] },
      { source:'/hero-scene/:path*', headers:[{key:'X-Frame-Options',value:'SAMEORIGIN'}] },
      {
        source: '/((?!hero-scene/).*)',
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
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ]
  },
}

export default nextConfig
