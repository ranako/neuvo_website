# NEUVO Website Specification

> Phase 0 - Project Preparation
> Status: AWAITING FIGMA INPUT

## Overview

Neuvo is a premium, highly interactive website featuring:
- 3D/WebGL experiences with React Three Fiber
- Parallax and advanced scroll animations
- Video integration
- Responsive design across all devices
- Strong performance optimization
- Figma-driven design system

## Figma Integration

**Figma Analysis: WAITING FOR FIGMA URL**

The following will be defined once Figma is provided:
- [ ] Color palette
- [ ] Typography system
- [ ] Component library
- [ ] Spacing system
- [ ] Breakpoints
- [ ] Animation specifications
- [ ] 3D visual direction

## Reference Websites

**Reference Website Analysis: WAITING FOR REFERENCE URLs**

Technical and UX patterns from reference sites will be documented here.

## Technical Stack

### Core
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5.7
- **Styling**: Tailwind CSS 3.4
- **Package Manager**: npm

### 3D Stack
- **Three.js**: ^0.170.0
- **React Three Fiber**: ^8.17.10
- **Drei**: ^9.117.3
- **Postprocessing**: ^2.16.3
- **GLTFJSX**: ^6.5.3

### Animation Stack
- **GSAP**: ^3.12.5 (complex timelines, ScrollTrigger, cinematic)
- **Motion**: ^11.15.0 (UI transitions, component animations)
- **Anime.js**: ^3.2.2 (SVG, text effects, lightweight animations)
- **CSS**: Native transitions for simple hovers

### Scroll & Smooth Scrolling
- **Lenis**: ^1.1.14

### UI Component Library
- **shadcn/ui**: ^0.14.0 (accessible, customizable components)
- **Radix UI**: ^1.1.x (headless UI primitives)
- **Lucide React**: ^0.468.0 (icons)

### State Management
- **Zustand**: ^5.0.2 (if needed)

## Animation Architecture

### GSAP Responsibilities
- Complex timeline animations
- ScrollTrigger-driven sequences
- Cinematic scroll-driven animations
- 3D object animations
- Text reveal animations
- Staggered element animations

### Motion Responsibilities
- Menu open/close transitions
- Modal animations
- Component mount/unmount
- Layout animations
- Hover effects on interactive elements

### Anime.js Responsibilities
- SVG path animations
- Letter-by-letter text animations
- Staggered list animations
- Morphing animations
- Lightweight entrance/exit animations
- Custom easing functions

### CSS Responsibilities
- Simple hover states
- Basic transitions
- Loading states
- Focus states

### Native APIs
- IntersectionObserver for lazy loading
- Web Animations API for simple keyframe animations

## Scroll & Parallax Strategy

### Lenis Configuration
- Smooth scroll enabled globally
- ScrollTrigger synchronization
- Reduced motion support
- Mobile-optimized behavior

### Parallax Layers
- Background parallax (slow)
- Content parallax (medium)
- Foreground parallax (fast)
- 3D depth effect with scroll

## 3D Architecture

### Scene Management
- Single Canvas component at app level
- Scene switching for different sections
- Camera animations with GSAP
- Environment maps for reflections

### Model Pipeline
```
Blender → GLB/GLTF → Optimization → Compression → R3F
```

### Optimization Strategy
- Draco compression
- Meshopt compression
- KTX2 texture compression
- LOD (Level of Detail)
- Geometry instancing
- Texture atlasing

### Memory Management
- Aggressive disposal of unused geometries/materials
- Texture pooling
- Progressive loading
- Loading screens

### WebGL Fallback Strategy
```
Good WebGL device → Full 3D experience
Weak device / WebGL unavailable → Reduced/Static fallback
```

Fallback options:
1. High-quality static image
2. Looping video
3. Lightweight canvas animation
4. Reduced polygon 3D
5. No post-processing

## Video Strategy

### Supported Formats
- MP4 (primary)
- WebM (secondary)

### Loading Strategy
- IntersectionObserver for lazy loading
- Poster images for initial display
- Muted autoplay for background video
- Reduced motion: disable autoplay

### Mobile Considerations
- Lower resolution variants
- Data-saving mode detection
- User-initiated playback option

### Asset Structure
```
public/videos/
├── hero.mp4
├── hero-poster.webp
├── mobile/
│   └── hero-mobile.mp4
└── compressed/
    └── hero-light.mp4
```

## Image Strategy

### Next.js Image Optimization
- AVIF with WebP fallback
- Responsive srcset generation
- Lazy loading by default
- Priority loading for LCP images

### Responsive Images
```tsx
<Image
  src="/images/hero.jpg"
  alt="Hero image"
  fill
  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 1200px"
  priority={isLCP}
/>
```

## Performance Strategy

### Core Web Vitals Targets
- LCP: < 2.5s
- CLS: < 0.1
- INP: < 200ms

### Code Splitting
- Dynamic imports for heavy components
- Route-based splitting
- 3D scenes lazy loaded

### 3D Performance
- GPU detection and adaptation
- Texture resolution based on device
- Post-processing levels
- Polygon budget per scene
- Draw call optimization

### Resource Loading
- Preload critical fonts
- Preconnect to CDN origins
- Resource hints for critical assets

## Accessibility Strategy

### Motion
- `prefers-reduced-motion` respected
- Alternative static content
- Keyboard-navigable animations

### 3D Accessibility
- WebGL fallback for screen readers
- Alt text for 3D elements
- Reduced motion mode

### General
- Semantic HTML
- ARIA labels where needed
- Focus management
- Color contrast compliance

## Responsive Breakpoints

| Breakpoint | Width | Target |
|------------|-------|--------|
| Mobile | < 640px | Smartphones |
| Tablet | 640px - 1024px | Tablets, Small laptops |
| Desktop | 1024px - 1440px | Standard desktops |
| Large Desktop | > 1440px | Large monitors |

### Mobile Adaptations
- Simplified 3D or static fallback
- Reduced animations
- Touch-optimized interactions
- Simplified navigation
- Reduced post-processing

## SEO Strategy

### Meta Tags
- Title template: `%s | Neuvo`
- Open Graph tags
- Twitter Card tags
- Canonical URLs
- Structured data (Organization)

### Technical SEO
- Sitemap generation
- Robots.txt
- Semantic HTML
- Performance optimization
- Mobile-first indexing

## Project Structure

```
neuvo/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Home page
│   └── globals.css         # Global styles + CSS variables
│
├── components/
│   ├── ui/                 # Reusable UI components
│   ├── layout/             # Layout components (Header, Footer, Nav)
│   ├── sections/           # Page sections (Hero, Features, etc.)
│   ├── animations/         # Animation components (ScrollTrigger, etc.)
│   └── 3d/                # 3D components
│       ├── scenes/         # Scene components
│       ├── models/         # 3D model components
│       ├── materials/      # Custom materials
│       ├── shaders/        # Custom shaders
│       └── effects/        # Post-processing effects
│
├── hooks/                  # Custom React hooks
├── lib/                    # Libraries and utilities
├── utils/                  # Helper functions
├── config/                 # Configuration files
├── shaders/                # GLSL shader files
│
├── public/
│   ├── images/             # Optimized images
│   ├── videos/             # Video files
│   ├── models/             # 3D models (GLB, GLTF)
│   ├── textures/           # 3D textures
│   ├── fonts/              # Custom fonts
│   └── icons/              # Favicons and icons
│
├── .claude/
│   └── skills/             # Claude Code skills
│
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
└── NEUVO-*.md             # Documentation files
```

## TODO - Awaiting Information

### BLOCKING (Required for Implementation)
- [ ] Figma design file URL
- [ ] Company content (text, images, videos)
- [ ] 3D model assets (if any)
- [ ] Reference websites for design direction

### IMPORTANT (Needed for Full Implementation)
- [ ] Specific animation requirements
- [ ] Video assets
- [ ] Performance budgets
- [ ] Browser support requirements

### OPTIONAL (Enhancements)
- [ ] CMS integration
- [ ] Analytics setup
- [ ] A/B testing strategy
- [ ] Internationalization

## Next Steps

Once Figma and reference materials are provided:
1. Analyze design in Figma
2. Extract design tokens
3. Build component library
4. Implement page sections
5. Add 3D experiences
6. Polish animations
7. Optimize performance
8. Accessibility audit
9. Cross-browser testing
