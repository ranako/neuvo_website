/**
 * The Recent Events cursor — markup only.
 *
 * NAMED FOR THE SECTION IT SERVES. The brief called this "PastEventsCursor",
 * but there is no Past Events section in this codebase — "View Past Events" is
 * a button label whose href points back at `#recent-events`. This runs in the
 * events section that exists, and the file follows the convention the other
 * two set: named after its section.
 *
 * TRANSLATED, NOT COPIED. Two things in Recent Events are already archival and
 * already chronological:
 *
 *  - the notched ticket (`NOTCHES`: nine r15 scallops per side). A torn stub
 *    IS the artifact of an event that has already happened.
 *  - `.ev-line-ball`, a marker that runs the whole length of a hairline over
 *    13s / 19s / 11s. Motion ALONG a line is progression through time.
 *
 * So: a perforation axis with a marker on it, and a wake behind the marker.
 * What it is not is a ticket miniature — no notched card, no glass, no QR.
 *
 * WHY IT CANNOT BE MISTAKEN FOR THE OTHER TWO. System is concentric and
 * stroked; Reviews is paired and filled. This is LINEAR and directional: a
 * horizontal axis, a vertical marker across it, and two dots trailing behind.
 * It is also the only one that is light — the band is #050505.
 *
 * The wake is emergent, not authored: each layer follows the pointer with more
 * latency than the last, so the group stretches into a trail while moving and
 * closes to a compact mark at rest. That is this cursor's idle behaviour, and
 * it is a third distinct one — System rotates, Reviews breathes, this one
 * responds only to travel.
 */
export function EventsCursor() {
  return (
    <>
      {/*
        The perforation axis. Slowest layer, so the line settles last and the
        marker always arrives ahead of its own timeline.
      */}
      <div data-cur="ev-axis" className="cur-layer">
        <svg
          className="cur-ev-svg"
          width="64"
          height="24"
          viewBox="0 0 64 24"
          fill="none"
        >
          {/*
            A tear line: straight runs interrupted by five small scallops. The
            ticket's edge profile at 1/7 scale — the bite radius is the only
            thing borrowed, not the count or the pitch, which at this size
            would read as noise.
          */}
          <path
            data-cur="ev-perf"
            d="M10 14 H14 A2.2 2.2 0 0 0 18.4 14 H22.4 A2.2 2.2 0 0 0 26.8 14 H30.8 A2.2 2.2 0 0 0 35.2 14 H39.2 A2.2 2.2 0 0 0 43.6 14 H47.6 A2.2 2.2 0 0 0 52 14 H56"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth="1.2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* The far trailing marker — faintest and last to catch up. */}
      <div data-cur="ev-t2" className="cur-layer">
        <span data-cur="ev-t2-dot" className="cur-ev-trail cur-ev-trail--far" />
      </div>

      {/* The near trailing marker. */}
      <div data-cur="ev-t1" className="cur-layer">
        <span data-cur="ev-t1-dot" className="cur-ev-trail cur-ev-trail--near" />
      </div>

      {/*
        The marker itself: a vertical tick crossing the horizontal axis, which
        is what makes it read as a position in time rather than as a dot.
      */}
      <div data-cur="ev-core" className="cur-layer">
        <span data-cur="ev-core-mark" className="cur-ev-core" />
      </div>
    </>
  )
}

export default EventsCursor
