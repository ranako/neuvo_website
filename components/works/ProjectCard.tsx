'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { gsap } from '@/lib/gsap'
import type { Project } from '@/lib/works'
import { cn } from '@/lib/utils'

/**
 * A Works card — Figma `Frame 214/215/196/197/198` (0:359, 0:363, 0:367,
 * 0:372, 0:376). Layout, copy, imagery and typography are untouched; this
 * supplies the glass surface and the pointer interaction.
 *
 * The panel is a sheet of glass over the section's red atmosphere: it tilts
 * toward the pointer, the image drifts against the tilt, the text drifts less
 * again, and a reflection tracks the cursor across the surface. Each layer
 * settles on a slightly different curve, which is what reads as depth.
 *
 * All of it runs through GSAP quickTo — a pointer move writes straight to the
 * element, so the card never re-renders while the pointer is inside it.
 */

/** Degrees of tilt at the card's edges. Glass panel, not a trading card. */
const MAX_TILT = 3.5
/** Lift and scale at rest → hovered. */
const LIFT = -6
const SCALE = 1.02
/** Counter-drift, in px, for the image and the text. */
const IMAGE_SHIFT = 5
const TEXT_SHIFT = 1.5

export function ProjectCard({
  project,
  interactive,
  /** 1 on desktop, lower on tablet — scales the whole interaction down. */
  strength = 1,
  className,
}: {
  project: Project
  /** False on touch devices and under reduced motion. */
  interactive: boolean
  strength?: number
  className?: string
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const glareRef = useRef<HTMLSpanElement>(null)

  const anim = useRef<Record<string, ((v: number) => void) | undefined>>({})

  const ensure = () => {
    if (anim.current.rotateX) return
    const panel = panelRef.current
    const image = imageRef.current
    const text = textRef.current
    const glare = glareRef.current
    if (!panel || !image || !text || !glare) return

    // Deliberately different settling times per layer. That small mismatch is
    // what makes the card read as depth rather than one plane moving.
    const panelEase = { duration: 0.65, ease: 'power3' } as const
    const innerEase = { duration: 0.95, ease: 'power3' } as const

    anim.current = {
      rotateX: gsap.quickTo(panel, 'rotateX', panelEase),
      rotateY: gsap.quickTo(panel, 'rotateY', panelEase),
      y: gsap.quickTo(panel, 'y', panelEase),
      scale: gsap.quickTo(panel, 'scale', panelEase),
      imgX: gsap.quickTo(image, 'x', innerEase),
      imgY: gsap.quickTo(image, 'y', innerEase),
      textX: gsap.quickTo(text, 'x', innerEase),
      textY: gsap.quickTo(text, 'y', innerEase),
      // Percentages, consumed by the reflection's radial-gradient. Interpolated
      // so the highlight trails the cursor instead of snapping to it.
      glareX: gsap.quickTo(glare, '--glare-x', { duration: 0.45, ease: 'power3' }),
      glareY: gsap.quickTo(glare, '--glare-y', { duration: 0.45, ease: 'power3' }),
    }
  }

  const handleMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (!interactive || event.pointerType !== 'mouse') return
    ensure()
    const bounds = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - bounds.left) / bounds.width
    const py = (event.clientY - bounds.top) / bounds.height
    // -0.5..0.5 from the card's centre.
    const x = px - 0.5
    const y = py - 0.5

    anim.current.rotateY?.(x * MAX_TILT * 2 * strength)
    anim.current.rotateX?.(-y * MAX_TILT * 2 * strength)
    anim.current.y?.(LIFT * strength)
    anim.current.scale?.(1 + (SCALE - 1) * strength)
    // The image leans against the tilt; the text follows at a third of the
    // distance. Parallax between layers, not elements moving independently.
    anim.current.imgX?.(-x * IMAGE_SHIFT * 2 * strength)
    anim.current.imgY?.(-y * IMAGE_SHIFT * 2 * strength)
    anim.current.textX?.(-x * TEXT_SHIFT * 2 * strength)
    anim.current.textY?.(-y * TEXT_SHIFT * 2 * strength)
    anim.current.glareX?.(px * 100)
    anim.current.glareY?.(py * 100)
  }

  const handleLeave = () => {
    if (!interactive) return
    ensure()
    // Every value returns to its exact resting number, on the same curve.
    anim.current.rotateX?.(0)
    anim.current.rotateY?.(0)
    anim.current.y?.(0)
    anim.current.scale?.(1)
    anim.current.imgX?.(0)
    anim.current.imgY?.(0)
    anim.current.textX?.(0)
    anim.current.textY?.(0)
  }

  return (
    <Link
      href={`/work/${project.slug}`}
      data-works-card
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onBlur={handleLeave}
      className={cn(
        'group block rounded-[30px] focus-visible:outline-none',
        'focus-visible:ring-2 focus-visible:ring-neuvo-red focus-visible:ring-offset-4',
        'focus-visible:ring-offset-[#050505]',
        className
      )}
      style={{ perspective: 1200 }}
    >
      <div
        ref={panelRef}
        className={cn(
          'glass-card relative flex flex-col gap-[0.6em] rounded-[30px]',
          'px-[4%] py-[3.5%] will-change-transform'
        )}
        // No overflow-hidden here: it would flatten preserve-3d and kill the
        // content depth. The decorative layer below does the clipping instead.
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Edge highlights and reflections. Clipped to the card's radius, and
            free of 3D children so the clip cannot flatten the panel. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[30px]"
        >
          {/* ::before — top edge highlight */}
          <span className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)]" />
          {/* ::after — left edge highlight */}
          <span className="absolute inset-y-0 left-0 w-px bg-[linear-gradient(180deg,rgba(255,255,255,0.55),transparent,rgba(255,255,255,0.2))]" />

          {/* Environmental red catching the panel edge — a sliver, not a border */}
          <span
            className={cn(
              'absolute inset-0 opacity-40 transition-opacity duration-500 ease-neuvo',
              '[@media(hover:hover)and(pointer:fine)]:group-hover:opacity-100',
              'bg-[linear-gradient(122deg,transparent_26%,rgba(255,26,26,0.09)_44%,transparent_58%)]'
            )}
          />

          {/* Reflection tracking the cursor across the glass */}
          <span
            ref={glareRef}
            className={cn(
              'absolute inset-0 opacity-0 transition-opacity duration-500 ease-neuvo',
              '[@media(hover:hover)and(pointer:fine)]:group-hover:opacity-100'
            )}
            style={
              {
                '--glare-x': 50,
                '--glare-y': 50,
                backgroundImage:
                  'radial-gradient(circle at calc(var(--glare-x) * 1%) calc(var(--glare-y) * 1%), rgba(255,255,255,0.10), rgba(255,0,0,0.03) 25%, transparent 60%)',
              } as React.CSSProperties
            }
          />
        </span>

        <div
          className="relative w-full overflow-hidden rounded-[clamp(1rem,2.9vw,2.32rem)]"
          style={{ aspectRatio: project.ratio }}
        >
          <div ref={imageRef} className="absolute inset-[-2%] will-change-transform">
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="(max-width: 767px) 92vw, (max-width: 1279px) 46vw, 44vw"
              // The push-in is CSS, so hover feedback never depends on a JS
              // frame having run.
              className={cn(
                'object-cover transition-[transform,filter] duration-700 ease-neuvo',
                'motion-safe:[@media(hover:hover)and(pointer:fine)]:group-hover:scale-[1.04]',
                '[@media(hover:hover)and(pointer:fine)]:group-hover:brightness-[1.05]',
                '[@media(hover:hover)and(pointer:fine)]:group-hover:contrast-[1.04]'
              )}
            />
          </div>

          {/* Red atmosphere settling over the image */}
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700',
              'ease-neuvo [@media(hover:hover)and(pointer:fine)]:group-hover:opacity-100',
              'bg-[radial-gradient(80%_60%_at_70%_10%,rgba(255,26,26,0.09),transparent_70%)]'
            )}
          />
        </div>

        {/* Title and metadata sit forward of the image in the 3D space. */}
        <div
          ref={textRef}
          className="relative flex flex-col gap-[0.6em] will-change-transform"
          style={{ transform: 'translateZ(15px)' }}
        >
          {/* Title — Forma DJR Banner Bold 40px @1277 */}
          <p className="font-grotesk text-[clamp(1.375rem,3.13vw,2.5rem)] font-bold leading-tight text-white">
            {project.title}
          </p>
          {/* Subtitle — Forma DJR Banner Medium 36px @1277 */}
          <p
            className="font-grotesk text-[clamp(0.9375rem,2.82vw,2.25rem)] font-medium leading-tight text-white/90"
            style={{ transform: 'translateZ(-3px)' }}
          >
            {project.subtitle}
          </p>
        </div>
      </div>
    </Link>
  )
}

export default ProjectCard
