# NEUVO Architecture Documentation

> Phase 0 - Technical Architecture

## Architecture Principles

### 1. Progressive Enhancement
- Start with a fully functional baseline
- Add 3D/animations where they enhance, not distract
- Graceful degradation for weaker devices

### 2. Performance First
- Every feature must pass performance review
- Lazy loading by default
- Code splitting at route and component level

### 3. Accessibility Always
- No feature implemented without accessibility consideration
- Reduced motion respected
- Screen reader support for all content

### 4. Type Safety
- Full TypeScript coverage
- Strict mode enabled
- Type-safe 3D components

## Technical Architecture

### Rendering Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                      Next.js App Router                      │
├─────────────────────────────────────────────────────────────┤
│  Server Components (default)                                │
│  ├── Static content                                          │
│  ├── SEO metadata                                            │
│  └── Layout components                                       │
│                                                              │
│  Client Components (use client)                              │
│  ├── 3D Canvas                                               │
│  ├── Animations                                              │
│  ├── Interactive components                                   │
│  └── State management                                        │
└─────────────────────────────────────────────────────────────┘
```

### Component Hierarchy

```
Root Layout
├── SmoothScrollProvider (Lenis)
├── ThemeProvider
├── 3D Canvas Provider
└── Page Content
    ├── Navigation
    ├── Hero Section
    │   └── 3D Scene
    ├── Feature Sections
    │   └── Scroll Animations
    ├── Content Sections
    └── Footer
```

## 3D Architecture

### Canvas Structure

```tsx
// Single Canvas at app level or section level
<Canvas
  camera={{ position: [0, 0, 5], fov: 45 }}
  gl={{
    antialias: true,
    powerPreference: 'high-performance',
    alpha: true,
  }}
  dpr={[1, 2]} // Limit pixel ratio
>
  {/* Lights */}
  <ambientLight intensity={0.5} />
  <directionalLight position={[10, 10, 5]} />

  {/* Environment */}
  <Environment preset="city" />

  {/* Scene Content */}
  <Scene />

  {/* Post-processing */}
  <EffectComposer>
    <Bloom />
    <Vignette />
  </EffectComposer>
</Canvas>
```

### Scene Management

- Each major section can have its own mini-scene
- Scenes are lazy-loaded
- Camera positions controlled by scroll progress
- Scene disposal when out of view

### 3D Component Patterns

```tsx
// Lazy-loaded model
const Model = dynamic(() => import('./Model'), {
  ssr: false,
  loading: () => <LoadingPlaceholder />
})

// Animated with GSAP
useEffect(() => {
  gsap.to(meshRef.current.position, {
    y: 1,
    scrollTrigger: {
      trigger: '#section',
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
    },
  })
}, [])
```

## Animation Architecture

### GSAP Integration

GSAP handles:
- ScrollTrigger animations
- Complex timeline sequences
- 3D object animations
- Text animations
- Staggered reveals

```tsx
// ScrollTrigger setup with Lenis
useEffect(() => {
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}, [])
```

### Motion Integration

Motion handles:
- UI component transitions
- Menu animations
- Modal/dialog animations
- Layout animations
- Page transitions

```tsx
// Menu animation
<AnimatePresence mode="wait">
  {isOpen && (
    <motion.div
      initial={{ opacity: 0, x: '100%' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '100%' }}
    >
      {/* Menu content */}
    </motion.div>
  )}
</AnimatePresence>
```

### Anime.js Integration

Anime.js handles:
- SVG path animations
- Complex text animations (letter-by-letter)
- Staggered list animations
- Morphing animations
- Lightweight entrance animations
- Custom easing functions

```tsx
// Text reveal animation
import { fadeIn, staggerIn, textReveal } from '@/lib/anime'

// Fade in
fadeIn('.element', 400)

// Staggered list
staggerIn('.list-item', 'up', 20, 50)

// Letter-by-letter text
textReveal('.heading', 50)
```

### Animation Library Responsibilities

| Library | Responsibilities |
|---------|------------------|
| **GSAP** | Complex timelines, ScrollTrigger, 3D, cinematic animations |
| **Motion** | UI transitions, menus, modals, layout animations |
| **Anime.js** | SVG, text effects, lightweight animations, custom easing |
| **CSS** | Hover states, basic transitions |
| **Native** | IntersectionObserver, Web Animations API |

## Scroll Architecture

### Lenis Configuration

```tsx
// Smooth scroll provider
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: 'vertical',
  smoothWheel: true,
  smoothTouch: false,
  touchMultiplier: 2,
})

// Sync with GSAP ScrollTrigger
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)
```

### Parallax Layers

```tsx
// Three-layer parallax
<div className="parallax-container">
  <div className="parallax-bg" data-speed="0.2">
    {/* Background elements */}
  </div>
  <div className="parallax-mid" data-speed="0.5">
    {/* Mid-ground elements */}
  </div>
  <div className="parallax-content" data-speed="0">
    {/* Content (no parallax) */}
  </div>
</div>
```

## State Management

### Zustand Store Pattern

```tsx
// stores/useAppStore.ts
import { create } from 'zustand'

interface AppState {
  isMenuOpen: boolean
  setMenuOpen: (open: boolean) => void
  scrollProgress: number
  setScrollProgress: (progress: number) => void
  isReducedMotion: boolean
  setReducedMotion: (reduced: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  isMenuOpen: false,
  setMenuOpen: (open) => set({ isMenuOpen: open }),
  scrollProgress: 0,
  setScrollProgress: (progress) => set({ scrollProgress: progress }),
  isReducedMotion: false,
  setReducedMotion: (reduced) => set({ isReducedMotion: reduced }),
}))
```

## Performance Architecture

### Resource Loading Strategy

```
Critical Path:
1. HTML + CSS
2. Fonts (preload)
3. Above-fold content
4. 3D scene (lazy)
5. Below-fold content

Non-critical:
- Analytics
- Social widgets
- Comments
```

### Image Optimization

```tsx
// Use Next.js Image with optimization
<Image
  src="/images/hero.jpg"
  alt="Hero"
  width={1200}
  height={800}
  priority={isAboveFold}
  placeholder="blur"
  blurDataURL={blurDataUrl}
/>
```

### 3D Asset Loading

```tsx
// Progressive loading
const { scene } = useGLTF('/models/hero.glb')

// With Draco compression
const { nodes, materials } = useGLTF('/models/hero.glb', true) // true = draco

// Preload
useGLTF.preload('/models/hero.glb')
```

## WebGL Fallback System

```tsx
// Detection and fallback
function SceneWithFallback() {
  const [webglSupported, setWebglSupported] = useState(true)
  const [isLowPower, setIsLowPower] = useState(false)

  useEffect(() => {
    // Check WebGL support
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    setWebglSupported(!!gl)

    // Check GPU power
    const debugInfo = gl?.getExtension('WEBGL_debug_renderer_info')
    const renderer = gl?.getParameter(debugInfo?.UNMASKED_RENDERER_WEBGL || 0)
    setIsLowPower(/Intel|SwiftShader|llvmpipe/i.test(renderer || ''))
  }, [])

  if (!webglSupported || isLowPower) {
    return <StaticFallback />
  }

  return <Full3DScene />
}
```

## Responsive Strategy

### Breakpoint System

```css
/* Tailwind default breakpoints */
/* sm: 640px  - Mobile landscape */
/* md: 768px  - Tablet */
/* lg: 1024px - Laptop */
/* xl: 1280px - Desktop */
/* 2xl: 1536px - Large desktop */
```

### Mobile Adaptations

```tsx
// 3D adaptations
const pixelRatio = isMobile ? 1 : Math.min(window.devicePixelRatio, 2)
const shadowMapSize = isMobile ? 512 : 2048
const postProcessing = isMobile ? 'none' : 'full'

// Animation adaptations
const animationDuration = isMobile ? 0.3 : 1.2
```

## Folder Structure Rationale

### `components/3d/`
- **scenes/**: Complete scene compositions
- **models/**: 3D model components (converted from GLTF)
- **materials/**: Reusable PBR materials, custom shaders
- **shaders/**: GLSL shader files
- **effects/**: Post-processing configurations

### `components/sections/`
- Self-contained page sections
- Each section includes its own animations and 3D
- Lazy-loaded independently

### `hooks/`
- Custom hooks for common patterns
- 3D-related hooks (useWebGL, useGPUTier)
- Animation hooks (useScrollProgress, useParallax)

### `lib/`
- Third-party library configurations
- GSAP plugin registrations
- Three.js utilities

## Development Guidelines

### File Naming
- Components: PascalCase (`HeroSection.tsx`)
- Hooks: camelCase with `use` prefix (`useScrollProgress.ts`)
- Utils: camelCase (`formatDate.ts`)
- Config: kebab-case (`config.ts`)

### Import Order
1. React/Next.js imports
2. Third-party imports
3. Internal imports
4. Relative imports

### Performance Checklist
- [ ] Lazy load all 3D content
- [ ] Use `dynamic` for heavy components
- [ ] Implement loading states
- [ ] Monitor bundle size
- [ ] Test on low-end devices

### Accessibility Checklist
- [ ] Test with keyboard navigation
- [ ] Test with screen reader
- [ ] Verify reduced motion works
- [ ] Check color contrast
