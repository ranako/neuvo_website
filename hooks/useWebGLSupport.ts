'use client'

import { useState, useEffect } from 'react'

interface WebGLSupport {
  supported: boolean
  isLowPower: boolean
  renderer: string | null
}

/**
 * Hook to detect WebGL support and GPU capabilities
 */
export function useWebGLSupport(): WebGLSupport {
  const [support, setSupport] = useState<WebGLSupport>({
    supported: true,
    isLowPower: false,
    renderer: null,
  })

  useEffect(() => {
    const detectWebGL = () => {
      try {
        const canvas = document.createElement('canvas')
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')

        if (!gl) {
          setSupport({ supported: false, isLowPower: true, renderer: null })
          return
        }

        // Check GPU tier
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
        const renderer = debugInfo
          ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
          : null

        // Detect low-power GPUs
        const isLowPower = /Intel|SwiftShader|llvmpipe|Software|Mali-4/i.test(
          renderer || ''
        )

        setSupport({ supported: true, isLowPower, renderer })
      } catch {
        setSupport({ supported: false, isLowPower: true, renderer: null })
      }
    }

    detectWebGL()
  }, [])

  return support
}
