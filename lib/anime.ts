/**
 * Anime.js integration for complex animations
 * Anime.js handles:
 * - SVG animations
 * - Staggered animations
 * - Timeline-based sequences
 * - Morphing animations
 * - Custom easing
 */

import anime from 'animejs'

/**
 * Create a fade-in animation
 */
export function fadeIn(target: string | Element, duration = 400) {
  return anime({
    targets: target,
    opacity: [0, 1],
    duration,
    easing: 'easeOutQuad',
  })
}

/**
 * Create a slide-in animation
 */
export function slideIn(
  target: string | Element,
  direction: 'up' | 'down' | 'left' | 'right' = 'up',
  distance = 30,
  duration = 400
) {
  const directions = {
    up: { translateY: [distance, 0] },
    down: { translateY: [-distance, 0] },
    left: { translateX: [distance, 0] },
    right: { translateX: [-distance, 0] },
  }

  return anime({
    targets: target,
    ...directions[direction],
    opacity: [0, 1],
    duration,
    easing: 'easeOutQuad',
  })
}

/**
 * Create a staggered animation
 */
export function staggerIn(
  target: string | Element | Element[],
  direction: 'up' | 'down' | 'left' | 'right' = 'up',
  distance = 20,
  stagger = 50
) {
  const directions = {
    up: { translateY: [distance, 0], translateX: [0, 0] },
    down: { translateY: [-distance, 0], translateX: [0, 0] },
    left: { translateX: [distance, 0], translateY: [0, 0] },
    right: { translateX: [-distance, 0], translateY: [0, 0] },
  }

  return anime({
    targets: target,
    ...directions[direction],
    opacity: [0, 1],
    delay: anime.stagger(stagger),
    duration: 400,
    easing: 'easeOutQuad',
  })
}

/**
 * Create a scale animation
 */
export function scaleIn(target: string | Element, duration = 400) {
  return anime({
    targets: target,
    scale: [0.8, 1],
    opacity: [0, 1],
    duration,
    easing: 'easeOutBack',
  })
}

/**
 * Create a rotate animation
 */
export function rotateIn(target: string | Element, duration = 600) {
  return anime({
    targets: target,
    rotate: [45, 0],
    opacity: [0, 1],
    duration,
    easing: 'easeOutQuad',
  })
}

/**
 * Create a letter-by-letter text animation
 */
export function textReveal(target: string | Element, delay = 50) {
  // Split text into individual characters
  const text = typeof target === 'string' ? target : (target as HTMLElement).textContent || ''
  const element = typeof target === 'string' ? null : (target as HTMLElement)

  if (element) {
    element.innerHTML = text
      .split('')
      .map((char) => `<span class="inline-block">${char === ' ' ? '&nbsp;' : char}</span>`)
      .join('')

    return anime({
      targets: `${typeof target === 'string' ? target : ''} span`,
      opacity: [0, 1],
      translateY: [10, 0],
      delay: anime.stagger(delay),
      duration: 300,
      easing: 'easeOutQuad',
    })
  }

  return anime({
    targets: target,
    opacity: [0, 1],
    duration: 300,
    easing: 'easeOutQuad',
  })
}

/**
 * Create a blur animation
 */
export function blurIn(target: string | Element, duration = 600) {
  return anime({
    targets: target,
    filter: ['blur(10px)', 'blur(0px)'],
    opacity: [0, 1],
    duration,
    easing: 'easeOutQuad',
  })
}

/**
 * Create a typing animation
 */
export function typing(target: string | Element, speed = 80) {
  const text = typeof target === 'string' ? target : (target as HTMLElement).textContent || ''
  const element = typeof target === 'string' ? null : (target as HTMLElement)

  if (element) {
    element.textContent = ''

    return anime({
      targets: element,
      textContent: ['', text],
      duration: text.length * speed,
      easing: 'linear',
    })
  }

  return anime({
    targets: target,
    duration: 300,
  })
}

/**
 * Create a pulse animation
 */
export function pulse(target: string | Element, scale = 1.1) {
  return anime({
    targets: target,
    scale: [1, scale, 1],
    duration: 400,
    easing: 'easeInOutQuad',
  })
}

/**
 * Create a bounce animation
 */
export function bounce(target: string | Element) {
  return anime({
    targets: target,
    translateY: [-20, 0],
    duration: 600,
    easing: 'easeOutBounce',
  })
}

/**
 * Shuffle animation for lists
 */
export function shuffle(targets: Element[], duration = 400) {
  return anime({
    targets,
    translateX: anime.stagger(10, { grid: [1, targets.length], from: 'center' }),
    opacity: [0, 1],
    delay: anime.stagger(100),
    duration,
    easing: 'easeOutQuad',
  })
}

/**
 * Create a timeline for sequenced animations
 */
export function createTimeline() {
  const timeline = anime.timeline()

  return {
    add: (
      target: string | Element | Element[],
      animation: object,
      offset?: number
    ) => {
      timeline.add(animation as any, offset)
      return timeline
    },
    play: () => timeline.play(),
    pause: () => timeline.pause(),
    restart: () => timeline.restart(),
  }
}

/**
 * Parallax scroll effect
 */
export function parallaxScroll(
  target: string | Element,
  speed = 0.5,
  direction: 'vertical' | 'horizontal' = 'vertical'
) {
  const property = direction === 'vertical' ? 'translateY' : 'translateX'
  const scrollY = direction === 'vertical' ? window.scrollY : window.scrollX

  return anime({
    targets: target,
    [property]: scrollY * speed,
    duration: 0,
    easing: 'linear',
    update: (anim) => {
      const progress = anim.progress / 100
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const currentScroll = progress * maxScroll
      const translate = currentScroll * speed * -1

      anime.set(target, {
        [property]: translate,
      })
    },
  })
}

/**
 * Loop animation
 */
export function loop(target: string | Element, animation: object) {
  return anime({
    targets: target,
    ...animation,
    loop: true,
    easing: 'easeInOutSine',
  })
}

/**
 * Hover animation
 */
export function hoverScale(target: string | Element, scale = 1.05) {
  const element = typeof target === 'string' ? document.querySelector(target) : target
  if (!element) return

  element.addEventListener('mouseenter', () => {
    anime({
      targets: element,
      scale,
      duration: 200,
      easing: 'easeOutQuad',
    })
  })

  element.addEventListener('mouseleave', () => {
    anime({
      targets: element,
      scale: 1,
      duration: 200,
      easing: 'easeOutQuad',
    })
  })
}

/**
 * Scroll-triggered animation
 */
export function scrollAnimate(
  target: string | Element,
  animation: object,
  options: { offset?: number[]; duration?: number } = {}
) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          anime({
            targets: target,
            ...animation,
            duration: options.duration || 400,
          })
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.1 }
  )

  const element = typeof target === 'string' ? document.querySelector(target) : target
  if (element) {
    observer.observe(element)
  }

  return observer
}

export default anime
