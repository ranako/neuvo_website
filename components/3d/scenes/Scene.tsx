'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { Canvas } from '@react-three/fiber'
import { Suspense, useMemo } from 'react'
import { Environment, Float, useProgress, Html } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { useWebGLSupport } from '@/hooks/useWebGLSupport'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useIsMobile } from '@/hooks/useMediaQuery'

/**
 * Loading indicator for 3D scene
 */
function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div className="flex flex-col items-center gap-2">
        <div className="w-12 h-12 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground"><SiteText id="14fd0d4a067e" value={progress.toFixed(0)} source="components/3d/scenes/Scene.tsx"/><SiteText id="80951c25a37a" value={"%"} source="components/3d/scenes/Scene.tsx"/></p>
      </div>
    </Html>
  )
}

/**
 * Loading fallback component
 */
export function SceneLoader() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-muted">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground"><SiteText id="6d730bee8b30" value={"Loading 3D scene..."} source="components/3d/scenes/Scene.tsx"/></p>
      </div>
    </div>
  )
}

/**
 * 3D Scene fallback for unsupported/low-power devices
 */
export function SceneFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-primary">
      <div className="text-center text-white">
        <h2 className="text-2xl font-bold mb-2"><SiteText id="066228ab2a85" value={"3D Experience"} source="components/3d/scenes/Scene.tsx"/></h2>
        <p className="text-sm opacity-80"><SiteText id="0b7325237677" value={"Enable WebGL for the full experience"} source="components/3d/scenes/Scene.tsx"/></p>
      </div>
    </div>
  )
}

/**
 * Main Scene component with post-processing
 */
function SceneContent({
  children,
  enablePostProcessing = true,
}: {
  children: React.ReactNode
  enablePostProcessing?: boolean
}) {
  const isMobile = useIsMobile()
  const reducedMotion = useReducedMotion()

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <directionalLight position={[-10, -10, -5]} intensity={0.3} />

      {/* Environment */}
      <Environment preset="city" />

      {/* Scene content */}
      <Suspense fallback={<Loader />}>{children}</Suspense>

      {/* Post-processing (desktop only, respect reduced motion) */}
      {enablePostProcessing && !isMobile && !reducedMotion && (
        <EffectComposer>
          <Bloom
            intensity={0.5}
            luminanceThreshold={0.9}
            luminanceSmoothing={0.9}
          />
          <Vignette eskil={false} offset={0.1} darkness={0.5} />
        </EffectComposer>
      )}
    </>
  )
}

/**
 * Scene wrapper with WebGL detection and performance optimization
 */
export function Scene({
  children,
  enablePostProcessing = true,
  className = '',
}: {
  children: React.ReactNode
  enablePostProcessing?: boolean
  className?: string
}) {
  const { supported, isLowPower } = useWebGLSupport()
  const isMobile = useIsMobile()

  // Show fallback if WebGL not supported or device is low-power
  if (!supported || isLowPower) {
    return <SceneFallback />
  }

  const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio, 2)

  return (
    <div className={`canvas-container ${className}`}>
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: true,
        }}
      >
        <SceneContent enablePostProcessing={enablePostProcessing && !isLowPower}>
          {children}
        </SceneContent>
      </Canvas>
    </div>
  )
}

/**
 * Float wrapper for floating animation
 */
export function Floating({
  children,
  speed = 1,
  rotationIntensity = 0.5,
  floatIntensity = 0.5,
}: {
  children: React.ReactNode
  speed?: number
  rotationIntensity?: number
  floatIntensity?: number
}) {
  return (
    <Float
      speed={speed}
      rotationIntensity={rotationIntensity}
      floatIntensity={floatIntensity}
    >
      {children}
    </Float>
  )
}

export default Scene
