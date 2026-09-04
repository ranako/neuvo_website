/**
 * The System cursor — markup only.
 *
 * Three layers, each positioned independently by `NeuvoCursor` so they can
 * carry different amounts of inertia. The `data-cur` attributes are the
 * contract between this file and the controller; nothing here holds state.
 *
 * TRANSLATED, NOT COPIED. The System field draws concentric hairline circles,
 * a dotted stroke at a 1.6-on-6.4 pitch with round caps, and an axis with
 * capped ends (see `GraphField.tsx`). Those are the section's drafting
 * conventions and they are what this borrows — not its composition. The graph
 * itself is a Venn with poles, labels and pills; shrinking that to 30px would
 * be illegible mush.
 *
 * `--system-ring` is the section's own stroke colour and it is red, which is
 * excluded, so the geometry arrives in ink instead.
 *
 * SIMPLIFIED FOR SCALE, deliberately. An earlier pass had a third ring between
 * the dotted one and the core. At 30px it read as a smudge rather than as
 * three deliberate rings, so it went: dotted ring, solid ring, core, plus a
 * level axis. Four marks, each legible.
 */
export function SystemCursor() {
  return (
    <>
      {/*
        Outer: the dotted ring and the axis. The slowest layer, so the
        structure trails the point very slightly — layered machinery.
      */}
      <div data-cur="sys-outer" className="cur-layer">
        <svg
          className="cur-sys-svg"
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
        >
          {/*
            The dotted ring. Dash pitch, cap and width are `GraphField`'s
            exactly; at r15 the circumference is 94.2 user units, which lands
            almost exactly 12 dots around the ring — a rhythm rather than a
            dotted line that happens to close.
          */}
          <circle
            data-cur="sys-ring-dotted"
            cx="32"
            cy="32"
            r="15"
            stroke="rgba(12,12,12,0.34)"
            strokeWidth="1.6"
            strokeDasharray="1.6 6.4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          {/*
            The same ring, solid. Cross-faded with the dotted one on lock-on
            rather than tweening the dash array itself — a dash string
            interpolates unreliably, and two stacked circles cost nothing.
          */}
          <circle
            data-cur="sys-ring-solid"
            cx="32"
            cy="32"
            r="15"
            stroke="rgba(12,12,12,0.5)"
            strokeWidth="1.6"
            vectorEffect="non-scaling-stroke"
            opacity="0"
          />

          {/*
            The axis. It stays LEVEL while the ring rotates, which is where the
            sense of calibration comes from — a rotating axis would just read
            as spin. Caps are the section's `.system-axis-cap`.
          */}
          <g data-cur="sys-axis">
            <line
              x1="7"
              y1="32"
              x2="13"
              y2="32"
              stroke="rgba(12,12,12,0.4)"
              strokeWidth="1.6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="51"
              y1="32"
              x2="57"
              y2="32"
              stroke="rgba(12,12,12,0.4)"
              strokeWidth="1.6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="7" cy="32" r="1.25" fill="rgba(12,12,12,0.4)" />
            <circle cx="57" cy="32" r="1.25" fill="rgba(12,12,12,0.4)" />
          </g>
        </svg>
      </div>

      {/* Mid: the inner hairline ring. */}
      <div data-cur="sys-mid" className="cur-layer">
        <svg
          className="cur-sys-svg"
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
        >
          <circle
            cx="32"
            cy="32"
            r="8"
            stroke="rgba(12,12,12,0.28)"
            strokeWidth="1.6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Core: the fastest layer. This is the pointer. */}
      <div data-cur="sys-core" className="cur-layer">
        <span data-cur="sys-dot" className="cur-sys-dot" />
      </div>
    </>
  )
}

export default SystemCursor
