/**
 * The Client Reviews cursor — markup only.
 *
 * Two layers, positioned independently by `NeuvoCursor` with markedly more
 * inertia on the rear one, so the pair swims rather than tracks.
 *
 * TRANSLATED, NOT COPIED. The review lattice is built from soft-cornered
 * rectangles that overlap, sit off-centre, and are separated from one another
 * by opacity and scale — never by an outline. globals.css is explicit about
 * it: the active portrait "carries no frame — no white ring, no hairline edge
 * ... nothing outlines it." So these two shapes are filled, unstroked, offset
 * and unequal in weight. What they are NOT is a thumbnail of a card: no image,
 * no monogram, no frame, and at a size that reads as a mark rather than a
 * miniature.
 *
 * Two shapes, because the section is one person's account meeting another's.
 * That is the whole idea, carried abstractly — no bubble, no quote mark.
 *
 * The corner radius is a SHARE of the shape, 16.3%, which is the section's own
 * `--review-radius` rule (Figma's 38 on 233). It therefore stays proportional
 * while the shapes scale, exactly as the cards do.
 */
export function ReviewsCursor() {
  return (
    <>
      {/* Rear: lighter, smaller, slower. The other perspective. */}
      <div data-cur="rev-rear" className="cur-layer">
        <span data-cur="rev-rear-shape" className="cur-rev-shape cur-rev-shape--rear" />
      </div>

      {/* Front: the one the pointer is effectively at. */}
      <div data-cur="rev-front" className="cur-layer">
        <span data-cur="rev-front-shape" className="cur-rev-shape cur-rev-shape--front" />
      </div>
    </>
  )
}

export default ReviewsCursor
