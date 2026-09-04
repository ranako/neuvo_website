# NEUVO Dependencies Documentation

> Phase 0 - Dependency Management

## Dependency Overview

This document tracks all dependencies, their purpose, versions, and compatibility status.

## Core Dependencies

### Framework & Runtime

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| next | 15.1.3 | ✅ Compatible | React framework with App Router |
| react | 18.3.1 | ✅ Compatible | UI library |
| react-dom | 18.3.1 | ✅ Compatible | React DOM rendering |
| typescript | 5.7.2 | ✅ Compatible | Type safety |

### Type Definitions

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| @types/node | 22.10.2 | ✅ Compatible | Node.js types |
| @types/react | 18.3.17 | ✅ Compatible | React types |
| @types/react-dom | 18.3.5 | ✅ Compatible | React DOM types |
| @types/three | 0.170.0 | ✅ Compatible | Three.js types |

### Styling

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| tailwindcss | 3.4.17 | ✅ Compatible | Utility CSS framework |
| postcss | 8.4.49 | ✅ Compatible | CSS processing |
| autoprefixer | 10.4.20 | ✅ Compatible | Vendor prefixing |

## 3D Dependencies

### Three.js Ecosystem

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| three | 0.170.0 | ✅ Compatible | Core 3D library |
| @react-three/fiber | 8.17.10 | ✅ Compatible | React renderer for Three.js |
| @react-three/drei | 9.117.3 | ✅ Compatible | R3F helpers and utilities |
| @react-three/postprocessing | 2.16.3 | ✅ Compatible | Post-processing effects |
| gltfjsx | 6.5.3 | ✅ Compatible | GLTF to React component conversion |

### Version Compatibility Matrix

```
three: 0.170.0
├── @react-three/fiber: ^8.17.x (requires three >= 0.160.0)
├── @react-three/drei: ^9.117.x (requires three >= 0.160.0, r3f >= 8.x)
└── @react-three/postprocessing: ^2.16.x (requires three >= 0.160.0)
```

All 3D packages are compatible with each other and the latest Three.js version.

## Animation Dependencies

### GSAP

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| gsap | 3.12.5 | ✅ Compatible | Advanced animations |

**GSAP Addons** (install as needed):
- `gsap/ScrollTrigger` - Scroll-driven animations
- `gsap/MotionPathPlugin` - Path animations

### Motion

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| motion | 11.15.0 | ✅ Compatible | React animations |

**Note**: Motion is for UI animations. GSAP handles scroll and 3D animations.

### Compatibility Notes
- GSAP and Motion can coexist
- GSAP handles: ScrollTrigger, timelines, 3D
- Motion handles: UI transitions, layout, mount/unmount

### Anime.js

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| animejs | 3.2.2 | ✅ Compatible | Lightweight animation library |

**Anime.js Use Cases**:
- SVG path animations
- Staggered list animations
- Complex timeline sequences
- Morphing animations
- Custom easing functions
- Text animations (letter-by-letter)

**Note**: Anime.js complements GSAP and Motion. Use Anime.js for lightweight animations, SVG, and text effects.

## Scroll & Smooth Scrolling

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| lenis | 1.1.14 | ✅ Compatible | Smooth scroll library |

### Lenis Configuration

```tsx
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Initialize Lenis
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
})

// Sync with GSAP ScrollTrigger
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)
```

## State Management

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| zustand | 5.0.2 | ✅ Compatible | Lightweight state management |

**When to use**: Only if component state becomes complex. For simple state, use React's `useState`/`useReducer`.

## Linting & Code Quality

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| eslint | 9.17.0 | ✅ Compatible | Code linting |
| eslint-config-next | 15.1.3 | ✅ Compatible | Next.js ESLint config |

## UI Component Library (shadcn/ui)

### Radix UI Primitives

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| @radix-ui/react-avatar | 1.1.2 | ✅ Compatible | Avatar component |
| @radix-ui/react-dialog | 1.1.4 | ✅ Compatible | Dialog/modal |
| @radix-ui/react-dropdown-menu | 2.1.4 | ✅ Compatible | Dropdown menus |
| @radix-ui/react-label | 2.1.1 | ✅ Compatible | Form labels |
| @radix-ui/react-progress | 1.1.1 | ✅ Compatible | Progress bars |
| @radix-ui/react-separator | 1.1.1 | ✅ Compatible | Dividers |
| @radix-ui/react-tabs | 1.1.2 | ✅ Compatible | Tabbed interface |
| @radix-ui/react-tooltip | 1.1.6 | ✅ Compatible | Tooltips |

### shadcn/ui Utilities

| Package | Version | Status | Purpose |
|---------|---------|--------|---------|
| clsx | 2.1.1 | ✅ Compatible | Class name utility |
| tailwind-merge | 2.5.5 | ✅ Compatible | Tailwind merge |
| class-variance-authority | 0.7.1 | ✅ Compatible | Component variants |
| lucide-react | 0.468.0 | ✅ Compatible | Icon library |
| tailwindcss-animate | 1.0.7 | ✅ Compatible | Tailwind animations |

### shadcn/ui Components Available

| Component | Status | File |
|-----------|--------|------|
| Button | ✅ Ready | `components/ui/button.tsx` |
| Card | ✅ Ready | `components/ui/card.tsx` |
| Input | ✅ Ready | `components/ui/input.tsx` |
| Label | ✅ Ready | `components/ui/label.tsx` |
| Textarea | ✅ Ready | `components/ui/textarea.tsx` |
| Badge | ✅ Ready | `components/ui/badge.tsx` |
| Separator | ✅ Ready | `components/ui/separator.tsx` |
| Avatar | ✅ Ready | `components/ui/avatar.tsx` |
| Dialog | ✅ Ready | `components/ui/dialog.tsx` |
| DropdownMenu | ✅ Ready | `components/ui/dropdown-menu.tsx` |
| Tabs | ✅ Ready | `components/ui/tabs.tsx` |
| Tooltip | ✅ Ready | `components/ui/tooltip.tsx` |
| Progress | ✅ Ready | `components/ui/progress.tsx` |
| Skeleton | ✅ Ready | `components/ui/skeleton.tsx` |
| Sheet | ✅ Ready | `components/ui/sheet.tsx` |

### Adding More shadcn/ui Components

```bash
# Initialize shadcn/ui
npx shadcn@latest init

# Add individual components
npx shadcn@latest add button card dialog
```

## Dependency Status Summary

### ✅ Required & Installed

Core:
- next: 15.1.3
- react: 18.3.1
- react-dom: 18.3.1
- typescript: 5.7.2
- tailwindcss: 3.4.17
- postcss: 8.4.49
- autoprefixer: 10.4.20

3D:
- three: 0.170.0
- @react-three/fiber: 8.17.10
- @react-three/drei: 9.117.3
- @react-three/postprocessing: 2.16.3
- gltfjsx: 6.5.3

Animation:
- gsap: 3.12.5
- motion: 11.15.0
- animejs: 3.2.2

Scroll:
- lenis: 1.1.14

### ✅ Optional (Ready to Install)

State:
- zustand: 5.0.2

### 📋 Future Dependencies (Not Yet Needed)

| Package | When Needed | Purpose |
|---------|-------------|---------|
| draco3d | 3D asset optimization | Draco decoder for GLTF compression |
| @sentry/next | Production monitoring | Error tracking |
| @vercel/analytics | Production | Analytics |

## Version Update Policy

### Checking for Updates

```bash
# Check outdated packages
npm outdated

# Update specific package
npm update three

# Interactive update
npx npm-check-updates
```

### Update Procedure

1. Check peer dependencies
2. Update in development first
3. Test all 3D scenes
4. Test all animations
5. Verify bundle size
6. Update this document

## Security Considerations

### Known Security Practices

1. **No arbitrary scripts**: All scripts reviewed before execution
2. **Trusted sources only**: npm official registry
3. **Minimal dependencies**: Only install what's needed
4. **Regular audits**: Run `npm audit` periodically

### Package Audit

```bash
npm audit
npm audit fix
```

## Installation Commands

### Initial Setup
```bash
npm install
```

### Add Individual Package
```bash
npm install <package-name>
npm install -D <dev-package-name>
```

### Add 3D Dependencies
```bash
npm install three @react-three/fiber @react-three/drei @react-three/postprocessing
npm install -D @types/three
```

### Add Animation Dependencies
```bash
npm install gsap motion
```

### Add Scroll Dependencies
```bash
npm install lenis
```

## Peer Dependency Conflicts

### Potential Issues

1. **React 18 + older packages**: Some older packages may expect React 17
   - **Status**: All packages updated for React 18

2. **Three.js version**: R3F ecosystem requires matching Three.js versions
   - **Status**: All R3F packages compatible with Three.js 0.170.0

3. **Next.js 15**: Some packages may need transpilation
   - **Status**: `transpilePackages: ['three']` configured in next.config.ts

## Bundle Size Budget

| Bundle | Budget | Strategy |
|--------|--------|----------|
| Initial JS | < 150KB | Code splitting |
| 3D bundle | < 500KB | Lazy load |
| CSS | < 50KB | Purge unused |

## Performance Monitoring

Use these commands to monitor bundle size:

```bash
# Analyze bundle
npm run build
npx @next/bundle-analyzer

# Check performance
npm run lighthouse
```
