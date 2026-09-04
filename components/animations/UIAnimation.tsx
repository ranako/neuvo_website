'use client'

import { motion, AnimatePresence, MotionValue, useTransform, useMotionValue } from 'motion/react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface FadeProps {
  children: React.ReactNode
  in?: boolean
  className?: string
  duration?: number
}

export function Fade({ children, in: visible = true, className = '', duration = 0.3 }: FadeProps) {
  const reducedMotion = useReducedMotion()

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface SlideProps {
  children: React.ReactNode
  direction?: 'left' | 'right' | 'up' | 'down'
  in?: boolean
  className?: string
  distance?: number
  duration?: number
}

export function Slide({
  children,
  direction = 'up',
  in: visible = true,
  className = '',
  distance = 100,
  duration = 0.4,
}: SlideProps) {
  const reducedMotion = useReducedMotion()

  const directionMap = {
    up: { y: distance },
    down: { y: -distance },
    left: { x: distance },
    right: { x: -distance },
  }

  const initial = reducedMotion ? { opacity: 1 } : { opacity: 0, ...directionMap[direction] }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={initial}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={initial}
          transition={{ duration, ease: 'easeOut' }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface ScaleProps {
  children: React.ReactNode
  in?: boolean
  className?: string
  duration?: number
}

export function Scale({ children, in: visible = true, className = '', duration = 0.3 }: ScaleProps) {
  const reducedMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
          transition={{ duration }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface DrawerProps {
  children: React.ReactNode
  open: boolean
  onClose: () => void
  direction?: 'left' | 'right' | 'top' | 'bottom'
  className?: string
}

export function Drawer({
  children,
  open,
  onClose,
  direction = 'right',
  className = '',
}: DrawerProps) {
  const reducedMotion = useReducedMotion()

  const directionStyles = {
    left: { initial: { x: '-100%' }, animate: { x: 0 } },
    right: { initial: { x: '100%' }, animate: { x: 0 } },
    top: { initial: { y: '-100%' }, animate: { y: 0 } },
    bottom: { initial: { y: '100%' }, animate: { y: 0 } },
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40"
          />

          {/* Drawer content */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : directionStyles[direction].initial}
            animate={directionStyles[direction].animate}
            exit={reducedMotion ? { opacity: 0 } : directionStyles[direction].initial}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className={`fixed z-50 bg-background ${className} ${
              direction === 'left' || direction === 'right'
                ? 'top-0 bottom-0 w-80'
                : 'left-0 right-0 h-96'
            } ${direction === 'left' ? 'left-0' : direction === 'right' ? 'right-0' : ''} ${
              direction === 'top' ? 'top-0' : direction === 'bottom' ? 'bottom-0' : ''
            }`}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

interface ParallaxProps {
  children: React.ReactNode
  y?: MotionValue<number>
  yRange?: [number, number]
  className?: string
}

export function Parallax({ children, y, yRange = [-50, 50], className = '' }: ParallaxProps) {
  const reducedMotion = useReducedMotion()
  const fallback = useMotionValue(0)
  const yMotion = useTransform(y ?? fallback, [0, 1], yRange)

  if (reducedMotion || !y) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div style={{ y: yMotion }} className={className}>
      {children}
    </motion.div>
  )
}

export { motion, AnimatePresence }
