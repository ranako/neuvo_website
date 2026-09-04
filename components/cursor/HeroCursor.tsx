/**
 * The Hero cursor — markup only.
 *
 * A BOLD RING AND A DOT, which is the brief: 40px ring, 6px core, ink at full
 * weight, legible on an empty white screen from across the room. The previous
 * version was a 26px hairline arc at 0.34 alpha with a 3px core — elegant, and
 * invisible on the Hero's white ground, which is the problem this replaces.
 *
 * FOUR NESTED BOXES, one property each. This is the whole reason the file is
 * shaped like this rather than as one div:
 *
 *   .cur-layer            transform  = POSITION      (GSAP quickTo)
 *   [hero-ring-state]     transform  = STATE SCALE   (hover targets, click)
 *   [hero-ring-skew]      transform  = VELOCITY      (rotate + stretch)
 *   <circle>              stroke/fill                (tone, via CSS)
 *
 * Two authors on one `transform` is the trap the rest of this system is built
 * to avoid; a ring that must scale on hover AND stretch with speed AND follow
 * the pointer needs three boxes to do it in. The layer centres its children
 * with the `translate` property rather than `transform`, which is what frees
 * the first of them.
 *
 * THE LABEL IS A SIBLING of the scaling box, not a child. Inside it, "START"
 * would be scaled to double size along with the ring on the CTA state; beside
 * it, it stays 9px and simply fades in at the ring's centre. Both are
 * `.cur-layer > *`, so both are centred on the same point.
 *
 * TWO STROKES, NOT ONE. The ink ring carries a slightly wider halo underneath
 * it in the opposite tone. On white the halo is invisible; over the Image
 * Trail's dark-red tiles — which are `pointer-events: none` and so can never
 * be hit-tested, meaning the tone swap cannot help there — it is what keeps
 * the ring's edge readable. Visibility over blending, as asked.
 */
export function HeroCursor() {
  return (
    <>
      {/*
        The ring. The trailing layer — it follows at 0.22s against the core's
        0.06s, and that gap is the whole trailing effect.
      */}
      <div data-cur="hero-ring" className="cur-layer">
        <div data-cur="hero-ring-state" className="cur-hero-ring">
          <div data-cur="hero-ring-skew" className="cur-hero-skew">
            <svg
              className="cur-hero-svg"
              width="44"
              height="44"
              viewBox="0 0 44 44"
              fill="none"
            >
              {/* r20 = a 40px ring, with 2px of room for the stroke. */}
              <circle
                data-cur="hero-halo"
                cx="22"
                cy="22"
                r="20"
                strokeWidth="3.5"
                vectorEffect="non-scaling-stroke"
              />
              {/* The CTA disc. Hidden at rest; it is what the label sits on. */}
              <circle data-cur="hero-fill" cx="22" cy="22" r="20" />
              <circle
                data-cur="hero-line"
                cx="22"
                cy="22"
                r="20"
                strokeWidth="1.75"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>

        {/*
          The label needs a FIXED-SIZE frame around it, and this is not
          decoration.

          `.cur-layer > *` centres its children with `translate: -50% -50%`,
          and GSAP folds that independent property into its own transform cache
          the first time it animates the element. It did so at mount, while the
          span was still empty — so -50% of zero width baked in as zero and the
          word sat with its left edge on the cursor's centre, measured 17.6px
          off. The frame has a size before anything touches it, and GSAP never
          animates the frame, so the centring survives; the word is centred
          inside it by flex, at whatever width the copy turns out to be.
        */}
        <span data-cur="hero-label-box" className="cur-hero-label-box">
          {/* Copy comes from the button's own `data-cursor-label`. */}
          <span data-cur="hero-label" className="cur-hero-label" />
        </span>
      </div>

      {/* The core. The fastest-tracking layer of any cursor on the site. */}
      <div data-cur="hero-core" className="cur-layer">
        <span data-cur="hero-dot" className="cur-hero-dot" />
      </div>
    </>
  )
}

export default HeroCursor
