import { create } from 'zustand'

interface AppState {
  // Navigation
  isMenuOpen: boolean
  setMenuOpen: (open: boolean) => void
  toggleMenu: () => void

  // Scroll
  scrollProgress: number
  setScrollProgress: (progress: number) => void

  // Performance
  isReducedMotion: boolean
  setReducedMotion: (reduced: boolean) => void
  isLowPowerDevice: boolean
  setLowPowerDevice: (lowPower: boolean) => void

  // 3D
  webglSupported: boolean
  setWebglSupported: (supported: boolean) => void

  // Loading
  isLoading: boolean
  setLoading: (loading: boolean) => void
  loadingProgress: number
  setLoadingProgress: (progress: number) => void
}

export const useAppStore = create<AppState>((set) => ({
  // Navigation
  isMenuOpen: false,
  setMenuOpen: (open) => set({ isMenuOpen: open }),
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),

  // Scroll
  scrollProgress: 0,
  setScrollProgress: (progress) => set({ scrollProgress: progress }),

  // Performance
  isReducedMotion: false,
  setReducedMotion: (reduced) => set({ isReducedMotion: reduced }),
  isLowPowerDevice: false,
  setLowPowerDevice: (lowPower) => set({ isLowPowerDevice: lowPower }),

  // 3D
  webglSupported: true,
  setWebglSupported: (supported) => set({ webglSupported: supported }),

  // Loading
  isLoading: true,
  setLoading: (loading) => set({ isLoading: loading }),
  loadingProgress: 0,
  setLoadingProgress: (progress) => set({ loadingProgress: progress }),
}))

export default useAppStore
