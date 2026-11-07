import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { brandLogo, keyArt } from "./data"
import { Words } from "./Reveal"

export function Hero() {
  const [pressed, setPressed] = useState(false)
  const [pulse, setPulse] = useState(0)
  const heldByKeyboard = useRef(false)

  const down = useCallback(() => {
    setPressed(true)
    setPulse((n) => n + 1)
  }, [])
  const up = useCallback(() => setPressed(false), [])

  // Pressing the real Ctrl key on the keyboard presses the on-screen one too.
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key !== "Control" || e.repeat) return
      heldByKeyboard.current = true
      down()
    }
    const onUp = (e: KeyboardEvent) => {
      if (e.key !== "Control") return
      heldByKeyboard.current = false
      up()
    }
    window.addEventListener("keydown", onDown)
    window.addEventListener("keyup", onUp)
    return () => {
      window.removeEventListener("keydown", onDown)
      window.removeEventListener("keyup", onUp)
    }
  }, [down, up])

  return (
    <section className="hero" id="top">
      <header className="site-header section-shell">
        <Link aria-label="Neuvo Haus home" className="brand" href="/">
          <img alt="Neuvo Haus" src={brandLogo} />
        </Link>
        <a className="hello-button" href="#footer">
          Say Hello
        </a>
      </header>

      <div className="hero__halo" aria-hidden="true" />

      <div className="hero__content section-shell">
        <h1>
          <Words as="em">No Leaks</Words>
          <Words as="span">Privacy with design</Words>
        </h1>
        <Words as="p" className="hero__eyebrow" delay={350}>
          Everything Is Under The
        </Words>

        <div className="ctrl-wrap">
          <span className="ctrl-glow" aria-hidden="true" />
          <span className="ctrl-pulse" key={pulse} aria-hidden="true" />
          <button
            aria-label="Ctrl key"
            className={`ctrl-key ${pressed ? "is-pressed" : ""}`}
            onBlur={up}
            onClick={(e) => {
              // Keyboard activation (Enter/Space) fires click with detail 0.
              if (e.detail === 0) {
                down()
                window.setTimeout(up, 140)
              }
            }}
            onPointerCancel={up}
            onPointerDown={down}
            onPointerLeave={up}
            onPointerUp={up}
            type="button"
          >
            <img alt="" draggable={false} src={keyArt} />
            <span className="ctrl-key__label">Ctrl</span>
          </button>
        </div>
      </div>
    </section>
  )
}
