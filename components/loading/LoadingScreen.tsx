'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const SRC = '/videos/loading.mp4'

/*
 * The reveal is the reference video's own ending, reversed. Every number here
 * was measured off `loading.mp4` frame by frame — see
 * `animation_reference_pack/LOADING_ANALYSIS.md` for the derivation.
 *
 * The ending is NOT a diagonal wipe, even though it reads as one. It is seven
 * equal vertical columns, each running a top-to-bottom wipe, fired left to
 * right one after another. The staircase edge is what you get when seven
 * staggered vertical fronts are seen together.
 *
 *   columns          7      boundaries land on exact multiples of 1920/7
 *   per column       0.50s  front travels 0 -> 1080px
 *   stagger          0.083s between adjacent columns
 *   total            1.00s  measured 3.167s -> 4.167s in the source
 *
 * Reversed, that is: each column's panel retracts upward, and the columns fire
 * RIGHT to LEFT — the last one to close is the first one to open.
 *
 * The handover is seamless because the video's final frames are pure #292822
 * and so are these columns: when the video is swapped out for them at `ended`,
 * nothing changes on screen. The retraction then reveals the site underneath.
 */
const COLUMNS = 7
const COLUMN_MS = 500
const STAGGER_MS = 1000 / 12 // 83.3ms — measured at 2.5 frames @30fps
const REVEAL_MS = COLUMN_MS + (COLUMNS - 1) * STAGGER_MS

/**
 * Fitted to the measured per-column front, sampled every source frame:
 * 0.0019, 0.0074, 0.0296, 0.0741, 0.1537, 0.2944, 0.5037, 0.699, 0.8296,
 * 0.9102, 0.9593, 0.9889, 1 — a hard, symmetric ease-in-out that crosses the
 * halfway point at exactly halfway and peaks at ~2.3x linear speed. Not one of
 * the stock curves; `ease-in-out` is less than half as sharp through the
 * middle, which is what makes stock easing read as a template.
 */
const EASE = 'cubic-bezier(0.62, 0, 0.38, 1)'

/** If the video cannot load or start by now, let the site through anyway. */
const SAFETY_MS = 8000

type Phase = 'video' | 'revealing'

/**
 * The intro loader.
 *
 * The site is already mounted underneath this the whole time — the overlay is
 * a sibling of `<main>` in the root layout, is `position: fixed`, and takes
 * part in no layout, so it cannot shift or reflow anything below it.
 *
 * Sequence: the video plays once with its own audio, and the moment it ends
 * the curtain retracts and the loader unmounts. `isLoading` in the store flips
 * false only when the retraction has finished, so it keeps meaning exactly
 * what it meant before — overlay up and scrolling locked.
 */
export function LoadingScreen() {
  const isLoading = useAppStore((state) => state.isLoading)
  const setLoading = useAppStore((state) => state.setLoading)
  const reducedMotion = useReducedMotion()

  const videoRef = useRef<HTMLVideoElement>(null)
  const columnsRef = useRef<HTMLSpanElement[]>([])
  const phaseRef = useRef<Phase>('video')
  const animationsRef = useRef<Animation[]>([])
  const guardRef = useRef<number>()

  const [phase, setPhase] = useState<Phase>('video')
  const [needsSound, setNeedsSound] = useState(false)

  const [checkedIntro, setCheckedIntro] = useState(false)
  useLayoutEffect(() => {
    if(window.parent!==window&&new URLSearchParams(location.search).has('studio-preview')){setLoading(false);setCheckedIntro(true);return}
    try { if (sessionStorage.getItem('neuvo:intro-seen') === 'true') setLoading(false) } catch { /* Storage can be unavailable in private contexts. */ }
    setCheckedIntro(true)
  }, [setLoading])
  // The <head> script painted the ink ground before hydration. Lift it in the
  // same commit that decides the intro: under the loader's own black columns
  // when it plays, or straight away when it is skipped.
  useLayoutEffect(() => {
    if (checkedIntro || !isLoading) document.documentElement.removeAttribute('data-intro')
  }, [checkedIntro, isLoading])
  const finish = useCallback(() => {
    try { sessionStorage.setItem('neuvo:intro-seen', 'true') } catch { /* The in-memory store still preserves client navigation. */ }
    setLoading(false)
  }, [setLoading])

  /**
   * Retract the curtain. Runs once — `phaseRef` rather than `phase`, because
   * this is called from media events and timeouts that hold a stale closure.
   */
  const reveal = useCallback(() => {
    if (phaseRef.current === 'revealing') return
    phaseRef.current = 'revealing'

    // Stop the audio the instant the video is done with it, and stop decoding.
    const video = videoRef.current
    if (video) {
      video.pause()
      video.muted = true
    }
    setPhase('revealing')

    const columns = columnsRef.current.filter(Boolean)
    if (!columns.length) {
      finish()
      return
    }

    /*
     * WAAPI rather than GSAP or Framer Motion, both of which this project
     * already uses. Two reasons that are specific to this animation: it takes
     * the measured `cubic-bezier` verbatim where GSAP would need the curve
     * re-expressed as one of its own eases, and a transform-only animation on
     * seven solid-colour layers runs entirely on the compositor — no main
     * thread work at all while the page underneath is still settling, which is
     * the busiest moment in the whole page's life.
     */
    const animations = columns.map((column, index) =>
      column.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], {
        duration: COLUMN_MS,
        // Right to left: the reverse of the reference's left-to-right fire.
        delay: (COLUMNS - 1 - index) * STAGGER_MS,
        easing: EASE,
        fill: 'forwards',
      })
    )
    animationsRef.current = animations

    let settled = false
    const done = () => {
      if (settled) return
      settled = true
      finish()
    }

    Promise.all(animations.map((a) => a.finished)).then(done, done)
    // WAAPI promises do not resolve while a tab is backgrounded. The loader
    // must not be able to strand the page because someone switched away
    // mid-reveal, so a wall-clock guard finishes it either way.
    guardRef.current = window.setTimeout(done, REVEAL_MS + 400)
  }, [finish])

  // Reduced motion: no full-screen video, no audio, no sweeping panels.
  useEffect(() => {
    if (reducedMotion && isLoading) finish()
  }, [reducedMotion, isLoading, finish])

  /* --- playback, and the autoplay fallback ------------------------------- */
  useEffect(() => {
    if (!checkedIntro || !isLoading || reducedMotion) return
    const video = videoRef.current
    if (!video) return

    let unmountUnmute: (() => void) | undefined

    /*
     * Sound on by default, wherever the browser permits it.
     *
     * Unmuted autoplay is only allowed once a page has user activation, or
     * once the origin has earned enough media engagement. Neither is available
     * on a first visit, and this clip cannot earn engagement either: Chrome
     * only counts audible playback longer than seven seconds and this one runs
     * 4.37. So the unmuted attempt comes first — it succeeds on return visits
     * and wherever the policy is relaxed — and a muted autoplay, which is
     * always permitted, catches the rest.
     *
     * From there ANY gesture unmutes: the whole overlay is the target, not
     * just the visible hint. Listening on the document in the capture phase so
     * nothing downstream can swallow the event, and `click` alongside
     * `pointerdown` for input that never produces a pointer event.
     *
     * The video is never paused or restarted by any of this — it keeps
     * playing, and the sound simply joins it.
     */
    const attempt = () => {
      video.muted = false
      video.volume = 1
      video.play().catch(() => {
        video.muted = true
        setNeedsSound(true)

        const events = ['pointerdown', 'click', 'keydown', 'touchstart'] as const
        const unmute = () => {
          video.muted = false
          video.volume = 1
          setNeedsSound(false)
          unmountUnmute?.()
        }
        events.forEach((type) =>
          document.addEventListener(type, unmute, { capture: true, once: true })
        )
        unmountUnmute = () => {
          events.forEach((type) =>
            document.removeEventListener(type, unmute, { capture: true })
          )
        }

        // If even a muted autoplay is refused, there is nothing to wait for.
        video.play().catch(reveal)
      })
    }

    if (video.readyState >= 3) attempt()
    else video.addEventListener('canplay', attempt, { once: true })

    video.addEventListener('ended', reveal, { once: true })
    video.addEventListener('error', reveal, { once: true })

    /*
     * Two different stalls, two different deadlines. Until playback starts the
     * risk is a download that never arrives, so the deadline is fixed. Once it
     * starts, the deadline becomes the clip's own remaining running time plus
     * slack — a single fixed timeout would have cut off a legitimately slow
     * start partway through the video.
     */
    let safety = window.setTimeout(reveal, SAFETY_MS)
    const onPlaying = () => {
      window.clearTimeout(safety)
      const remaining = Number.isFinite(video.duration)
        ? (video.duration - video.currentTime) * 1000
        : SAFETY_MS
      safety = window.setTimeout(reveal, remaining + 3000)
    }
    video.addEventListener('playing', onPlaying)

    return () => {
      window.clearTimeout(safety)
      video.removeEventListener('canplay', attempt)
      video.removeEventListener('playing', onPlaying)
      video.removeEventListener('ended', reveal)
      video.removeEventListener('error', reveal)
      unmountUnmute?.()
    }
  }, [checkedIntro, isLoading, reducedMotion, reveal])

  /* --- tear everything down once the loader is done ---------------------- */
  useEffect(() => {
    const video = videoRef.current
    return () => {
      window.clearTimeout(guardRef.current)
      animationsRef.current.forEach((animation) => animation.cancel())
      animationsRef.current = []
      if (!video) return
      // Stop the download and free the decoder — otherwise the element keeps
      // buffering a clip nobody will see again.
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [])

  /* --- scroll lock ------------------------------------------------------- */
  useEffect(() => {
    if (!isLoading) return
    const root = document.documentElement

    /*
     * `overflow: hidden` takes the scrollbar away, which widens the viewport
     * and reflows the page underneath — and it reflows BACK the moment the
     * loader releases, one frame after the reveal has finished and the page is
     * fully visible. That is a real layout shift with nothing hiding it.
     *
     * Holding the gutter open with padding keeps the page exactly where it
     * was. On overlay scrollbars (macOS, touch) the measurement is 0 and this
     * does nothing.
     */
    const gutter = window.innerWidth - root.clientWidth
    const previousOverflow = root.style.overflow
    const previousPadding = root.style.paddingRight

    root.style.overflow = 'hidden'
    if (gutter > 0) root.style.paddingRight = `${gutter}px`

    return () => {
      root.style.overflow = previousOverflow
      root.style.paddingRight = previousPadding
    }
  }, [isLoading])

  if (!checkedIntro || !isLoading) return null

  return (
    <div
      className="loading-screen"
      data-phase={phase}
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      {/*
        The curtain sits behind the video and is the same pure black the video
        ends on, so swapping to it at `ended` is invisible. It also fills the
        letterbox on aspect ratios the video does not cover.
      */}
      <div className="loading-curtain" aria-hidden>
        {Array.from({ length: COLUMNS }, (_, index) => (
          <span
            key={index}
            ref={(el) => {
              if (el) columnsRef.current[index] = el
            }}
            className="loading-curtain-col"
            style={{
              // A half-pixel of overlap on each side: at viewport widths that
              // are not a multiple of seven the columns would otherwise leave
              // hairline seams of the page showing through.
              left: `calc(${index} * 100% / ${COLUMNS} - 0.5px)`,
              width: `calc(100% / ${COLUMNS} + 1px)`,
            }}
          />
        ))}
      </div>

      <SiteElement component={"video"} cmsId="0e772d8f2ebf" cmsSource="components/loading/LoadingScreen.tsx"
        ref={videoRef}
        className="loading-video"
        src={SRC}
        preload="auto"
        playsInline
        disablePictureInPicture
        aria-hidden
      />

      {/*
        The hit area is the whole overlay, not the chip. The browser blocked
        the sound, so the fastest way back to it is for any instinctive click
        anywhere to work — the chip is only the hint that says so. The document
        listener above catches the same gesture, so this stays a real button
        purely for keyboard and assistive tech.
      */}
      {needsSound && (
        <button
          type="button"
          className="loading-sound"
          aria-label="Turn on sound"
          onClick={() => {
            const video = videoRef.current
            if (!video) return
            video.muted = false
            video.volume = 1
            setNeedsSound(false)
          }}
        >
          <span className="loading-sound-chip" aria-hidden>
            <SiteText id="30bd03cd92df" value={"Click anywhere for sound"} source="components/loading/LoadingScreen.tsx"/></span>
        </button>
      )}
    </div>
  )
}

export default LoadingScreen
