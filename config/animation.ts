/**
 * Animation timing configurations
 */

export const animationConfig = {
  // Durations (in seconds)
  durations: {
    fast: 0.15,
    normal: 0.3,
    slow: 0.5,
    slower: 0.8,
    slowest: 1.2,
  },

  // Easing curves
  easings: {
    // Standard easings
    easeInOut: 'power2.inOut',
    easeOut: 'power3.out',
    easeIn: 'power3.in',
    linear: 'none',

    // Custom easings
    smooth: 'power4.out',
    bounce: 'elastic.out(1, 0.3)',
    spring: 'spring(1, 80, 10, 0)',
  },

  // Stagger delays (in seconds)
  stagger: {
    fast: 0.05,
    normal: 0.1,
    slow: 0.15,
    slower: 0.2,
  },

  // Scroll trigger defaults
  scrollTrigger: {
    start: 'top 80%',
    end: 'bottom 20%',
    scrub: false,
    pin: false,
    markers: process.env.NODE_ENV === 'development',
  },
}

/**
 * Breakpoint configurations
 */
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
}

/**
 * Performance configurations
 */
export const performanceConfig = {
  // 3D settings
  dpr: {
    max: 2,
    mobile: 1,
  },

  // Texture quality
  textureQuality: {
    high: 2048,
    medium: 1024,
    low: 512,
  },

  // Post-processing
  postProcessing: {
    enabled: true,
    mobileEnabled: false,
    effects: ['bloom', 'vignette'],
  },

  // Animation
  animationQuality: {
    full: 'all animations',
    reduced: 'basic transitions only',
    minimal: 'no animations',
  },
}

/**
 * WebGL configurations
 */
export const webglConfig = {
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance' as WebGLPowerPreference,
  preserveDrawingBuffer: false,
}

/**
 * Asset optimization configurations
 */
export const assetConfig = {
  images: {
    formats: ['avif', 'webp'],
    quality: 80,
    sizes: {
      sm: 640,
      md: 1024,
      lg: 1440,
      xl: 1920,
    },
  },

  videos: {
    formats: ['mp4', 'webm'],
    compression: 'high',
    maxSize: 10 * 1024 * 1024, // 10MB
  },

  models: {
    format: 'glb',
    compression: 'draco',
    maxPolygons: {
      desktop: 100000,
      mobile: 50000,
    },
  },
}
