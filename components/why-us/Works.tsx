
import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react"
import { works } from "./data"
import { clamp, prefersReducedMotion, useInView } from "./hooks"
import { Reveal, Words } from "./Reveal"

const n = works.length

/** Shortest signed distance from the centred card on a looping ring (−2…2 for 5 cards). */
const ringOffset = (i: number, active: number) =>
  ((((i - active + Math.floor(n / 2)) % n) + n) % n) - Math.floor(n / 2)

/**
 * Looping 3D card fan. Whichever card the visitor picks glides to the centre;
 * the other cards stay on a ring, so there is never an empty side or a hard
 * end. Cards behind the front one are dimmed, and the whole fan has a layered
 * parallax tied to page scroll plus a gentle tilt toward the pointer.
 */
export function Works() {
  const [active, setActive] = useState(2)
  const [wrapped, setWrapped] = useState<number[]>([])
  const [stageRef, inView] = useInView<HTMLDivElement>(0.3)
  const fanRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; moved: boolean } | null>(null)

  const go = (target: number) => {
    const next = ((target % n) + n) % n
    if (next === active) return
    // A card that jumps from one end of the ring to the other must not fly
    // across the stage — it reappears quietly instead.
    const jumped = works
      .map((_, i) => i)
      .filter((i) => Math.abs(ringOffset(i, next) - ringOffset(i, active)) > 2)
    setWrapped(jumped)
    setActive(next)
  }

  useEffect(() => {
    if (!wrapped.length) return
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setWrapped([])),
    )
    return () => cancelAnimationFrame(id)
  }, [wrapped])

  // Scroll parallax: --s runs from +1 (stage entering from below) to −1 (leaving above).
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || prefersReducedMotion()) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = stage.getBoundingClientRect()
      const vh = window.innerHeight
      const s = clamp(
        (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2),
        -1,
        1,
      )
      stage.style.setProperty("--s", s.toFixed(4))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [stageRef])

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const fan = fanRef.current
    if (!fan) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    fan.style.setProperty("--tilt-y", `${x * 10}deg`)
    fan.style.setProperty("--tilt-x", `${-y * 7}deg`)
  }

  const onLeave = () => {
    fanRef.current?.style.setProperty("--tilt-y", "0deg")
    fanRef.current?.style.setProperty("--tilt-x", "0deg")
    drag.current = null
  }

  return (
    <section className="works" id="works">
      <Reveal className="works__head section-shell">
        <p className="pill"><SiteText id="d6b77858b617" value={"02 The Works"} source="components/why-us/Works.tsx"/></p>
        <h2>
          <Words>
            <SiteText id="4813d0381fa0" value={"The Latest"} source="components/why-us/Works.tsx"/><br />
            <SiteText id="24b7d72daa43" value={"Delivery"} source="components/why-us/Works.tsx"/></Words>
        </h2>
        <p>
          <SiteText id="ea7aca67674a" value={"We step in on high-stakes projects where execution can’t fail, from rebrands and marketing campaigns to product launches."} source="components/why-us/Works.tsx"/></p>
      </Reveal>

      <div
        aria-label="Latest projects"
        className={`fan-stage ${inView ? "is-in" : ""}`}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(active - 1)
          if (e.key === "ArrowRight") go(active + 1)
        }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, moved: false }
        }}
        onPointerLeave={onLeave}
        onPointerMove={(e) => {
          onMove(e)
          const d = drag.current
          if (d && !d.moved && Math.abs(e.clientX - d.x) > 60) {
            d.moved = true
            go(active + (e.clientX < d.x ? 1 : -1))
          }
        }}
        onPointerUp={() => {
          drag.current = null
        }}
        ref={stageRef}
        role="group"
        tabIndex={0}
      >
        <div className="fan-stage__glow" aria-hidden="true" />
        <div className="fan" ref={fanRef}>
          {works.map((w, i) => {
            const d = ringOffset(i, active)
            const a = Math.abs(d)
            return (
              <div
                className="fan__float"
                key={w.title}
                style={{ "--a": a } as CSSProperties}
              >
                <button
                  aria-current={d === 0}
                  aria-label={`Show ${w.title}`}
                  className={`fan__card ${wrapped.includes(i) ? "is-wrapped" : ""}`}
                  onClick={() => {
                    if (!drag.current?.moved) go(i)
                  }}
                  style={{ "--d": d, "--a": a, "--i": i } as CSSProperties}
                  type="button"
                >
                  <SiteElement cmsInstance={w.title} component={"img"} cmsId="5fc0e6bd6fb2" cmsSource="components/why-us/Works.tsx" alt="" draggable={false} src={w.image} />
                </button>
              </div>
            )
          })}
        </div>
      </div>
      <div className="works-pagination section-shell" aria-label="Project pagination" role="group">
        <button className="works-page-arrow" type="button" aria-label="Previous project" onClick={() => go(active - 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
        </button>
        <div className="works-page-numbers">
          {works.map((work, i) => (
            <button key={work.title} type="button" className="works-page-number" aria-label={`Project ${i + 1}: ${work.title}`} aria-current={i === active ? 'true' : undefined} onClick={() => go(i)}>
              <SiteText id="98ef8c0b80c6" value={String(i + 1).padStart(2, '0')} source="components/why-us/Works.tsx"/>
            </button>
          ))}
        </div>
        <button className="works-page-arrow" type="button" aria-label="Next project" onClick={() => go(active + 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
        </button>
        <p className="works-current-project" aria-live="polite"><SiteText id="6385aa14e585" value={works[active].title} source="components/why-us/Works.tsx"/></p>
      </div>
    </section>
  )
}
