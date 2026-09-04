# NEUVO Frontend Research Documentation

> Phase 0 - Research Findings

## Research Summary

This document captures research findings for the Neuvo website implementation.

## 1. Next.js 15 + React 18

### Key Findings
- Next.js 15 with App Router is the recommended approach
- Server Components by default, client components with `'use client'`
- Improved streaming and Suspense support
- Better performance with partial prerendering

### Implementation Notes
```tsx
// Server component (default)
export default function Page() {
  return <div>Server rendered</div>
}

// Client component
'use client'
export function ClientComponent() {
  const [state, setState] = useState()
  return <div>Client rendered</div>
}
```

## 2. Three.js + React Three Fiber

### Version Compatibility
- Three.js 0.170.0 is stable
- React Three Fiber 8.17.x is compatible
- Drei 9.117.x provides essential helpers
- Postprocessing 2.16.x for effects

### Best Practices
1. Use `useGLTF` for model loading
2. Enable Draco compression in loader
3. Set appropriate `dpr` (device pixel ratio)
4. Dispose resources properly
5. Use instancing for repeated geometry

### Code Patterns
```tsx
import { Canvas } from '@react-three/fiber'
import { useGLTF, Environment, Float } from '@react-three/drei'

function Model() {
  const { scene } = useGLTF('/models/hero.glb')

  return <primitive object={scene} />
}

function Scene() {
  return (
    <Canvas>
      <Environment preset="city" />
      <Float speed={2} rotationIntensity={1}>
        <Model />
      </Float>
    </Canvas>
  )
}
```

## 3. GSAP Animation

### Recommended Plugins
- ScrollTrigger (essential)
- MotionPathPlugin (optional)
- TextPlugin (if needed)

### Lenis Integration
```tsx
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis()
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)
```

### Performance Tips
- Use `scrub` for scroll-linked animations
- Avoid animating layout properties
- Use `will-change` sparingly
- Kill ScrollTriggers when component unmounts

## 4. Motion (Framer Motion Alternative)

### When to Use
- UI transitions (menus, modals)
- Page transitions
- Layout animations
- Mount/unmount animations

### When NOT to Use
- Scroll-driven animations (use GSAP)
- 3D animations (use GSAP + R3F)
- Complex timelines (use GSAP)

### Code Pattern
```tsx
import { motion, AnimatePresence } from 'motion/react'

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -20 }}
  transition={{ duration: 0.3 }}
>
  Content
</motion.div>
```

## 5. Smooth Scrolling with Lenis

### Configuration
```tsx
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
})
```

### GSAP Sync
Essential for ScrollTrigger to work with smooth scroll.

## 6. 3D Asset Pipeline

### Workflow
```
Design (Figma) → 3D Model (Blender) → Export (GLTF/GLB)
                                              ↓
                                    Optimization
                                              ↓
                                    Compression
                                              ↓
                                    React Three Fiber
```

### Recommended Tools
1. **Blender**: 3D modeling and GLTF export
2. **gltfjsx**: Convert GLTF to JSX components
3. **Draco**: Compression for geometry
4. **Meshopt**: Compression for meshes
5. **KTX2**: Texture compression

### Export Settings (Blender)
- Format: GLTF/GLB
- Compression: Draco
- Include: Normals, UVs, Materials
- Optimize: Remove unused vertices

## 7. Performance Optimization

### Image Optimization
- Use Next.js `<Image>` component
- Generate AVIF + WebP
- Implement blur placeholders
- Use `sizes` attribute for responsive

### 3D Performance
- Target 60fps on desktop
- Target 30fps on mobile
- Limit draw calls to < 100
- Use LOD for complex models
- Limit polygon count (100K desktop, 50K mobile)

### Bundle Optimization
- Dynamic imports for heavy components
- Route-based code splitting
- Tree-shaking unused code
- Monitor with bundle analyzer

## 8. WebGL Fallback

### Detection
```tsx
function useWebGLSupport() {
  const [supported, setSupported] = useState(true)

  useEffect(() => {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    setSupported(!!gl)
  }, [])

  return supported
}
```

### GPU Tier Detection
Use `@react-three/drei`'s `Gpu` component or `detect-gpu` package.

### Fallback Options
1. Static image
2. Video loop
3. Reduced 3D
4. No post-processing

## 9. Accessibility

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}
```

### 3D Accessibility
- Provide alternative content
- Respect reduced motion
- Allow keyboard navigation
- Screen reader announcements

### Focus Management
- Visible focus indicators
- Logical tab order
- Skip links
- Focus trapping in modals

## 10. Responsive Design

### Breakpoints
| Name | Width | Use Case |
|------|-------|----------|
| sm | 640px | Mobile landscape |
| md | 768px | Tablets |
| lg | 1024px | Laptops |
| xl | 1280px | Desktops |
| 2xl | 1536px | Large screens |

### Mobile 3D Strategy
- Reduce pixel ratio to 1
- Lower texture resolution
- Disable post-processing
- Use simpler shaders

## 11. SEO Considerations

### Metadata
- Title template with page name
- Description for each page
- Open Graph for social sharing
- Twitter Card support

### Technical SEO
- Semantic HTML
- Sitemap generation
- Robots.txt
- Structured data
- Performance (Core Web Vitals)

## 12. Industry Best Practices

### Animation Libraries
- **GSAP**: Industry standard for complex animations
- **Motion**: Great for React UI animations
- **Framer Motion**: Similar to Motion, heavier bundle

### 3D in Web
- **React Three Fiber**: Best React integration
- **TresJS**: Alternative, Vue-focused
- **Babylon.js**: More features, heavier

### Smooth Scroll
- **Lenis**: Modern, lightweight, GSAP-friendly
- **Locomotive Scroll**: Good but less maintained
- **Native CSS**: Limited control

## 13. Reference Patterns

### Premium Website Patterns
1. Apple: Smooth scroll, 3D product showcases
2. Stripe: Complex 3D interactions, performance
3. Airbnb: Image-focused, smooth animations
4. Nike: Cinematic scroll, bold typography

### Common Techniques
- Sticky sections with scroll progress
- Horizontal scroll sections
- 3D parallax on scroll
- Video backgrounds
- Morphing text animations
- Staggered reveals

## 14. Future Considerations

### Potential Additions
| Technology | Use Case | Priority |
|------------|----------|----------|
| CMS (Sanity/Contentful) | Content management | Medium |
| Analytics (Vercel/Google) | User tracking | Medium |
| Error tracking (Sentry) | Bug monitoring | High |
| CDN optimization | Global delivery | High |

### Monitoring Tools
- Lighthouse CI
- WebPageTest
- BrowserStack
- PageSpeed Insights

## 15. Key Takeaways

1. **Next.js 15 + App Router** is the foundation
2. **React Three Fiber** for 3D experiences
3. **GSAP + ScrollTrigger** for scroll animations
4. **Motion** for UI animations
5. **Lenis** for smooth scrolling
6. **Accessibility first** approach
7. **Performance budget** enforcement
8. **Progressive enhancement** strategy

## References

- [Next.js Documentation](https://nextjs.org/docs)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- [Drei Documentation](https://github.com/pmndrs/drei)
- [GSAP Documentation](https://gsap.com/docs)
- [Motion Documentation](https://motion.dev/docs)
- [Lenis Documentation](https://lenis.darkroom.engineering/)
