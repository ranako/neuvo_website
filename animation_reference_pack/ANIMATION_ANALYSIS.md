# System section — entry animation analysis

Derived from `frames_025s/` (29 frames, 0.25s apart, 1918×780 @ 30fps, ~7.27s total)
and the higher-quality `keyframes/` set. Every timing below was read off the
frames, not estimated from the README's approximate boundaries.

---

## Observed timeline

| Frame | State |
|---|---|
| `t_00.00` – `t_01.25` | **Full ecosystem, static.** Outer + inner rings, Brand (left), Product (right), Mastery Area (top centre), all seven dark core pills with their coloured icons, and all faded context pills. This is the finished composition. |
| `t_01.50` | **Everything gone.** No rings, no pills, no labels. The paragraph above the graph is unaffected throughout. |
| `t_01.75` | Still empty. |
| `t_02.00` | **Venn appears** — two overlapping dark circles, the overlap noticeably darker, labelled Brand / Mastery Area / Product. Appears at full opacity; no scale-in is visible between 1.75 and 2.00. |
| `t_02.25` – `t_03.50` | **Venn holds, completely static.** Six consecutive frames, ≈1.5s. This is the longest single beat in the animation. |
| `t_03.75` | **Morphed to a barbell.** One connected silhouette: a large bulb at the Brand end, a large bulb at the Product end, joined by a thin bar through the centre. The overlap lens is gone — the shape is uniformly dark. Rings have faded in faintly. Mastery Area is at the top. One tiny node dot is visible near the centre. |
| `t_04.00` | Bulbs smaller, bar thinner. 2–3 small icon chips present. |
| `t_04.25` | Bulbs smaller again. 5–6 icon chips, each a small dark circle with a coloured glyph. |
| `t_04.50` | Bulbs are now small end dots; the bar reads as the axis. All chips present. Faded context pills begin appearing. |
| `t_04.75` | **Chips expanding into pills** — "design systems" complete, "brandin…", "app…" mid-expansion. Context pills faded in. |
| `t_05.00` | Most pills expanded; one or two still finishing. |
| `t_05.25` – `t_07.00` | **Final state, static.** Identical to `t_00.00`. |

---

## Phase boundaries used for implementation

| Phase | Window | Content |
|---|---|---|
| 1 — Hold | 0.00 → 1.25 | Final composition visible and still |
| 2 — Collapse | 1.25 → 1.50 | Ecosystem fades/collapses out |
| 3 — Void | 1.50 → 1.95 | Empty |
| 4 — Venn in | 1.95 → 2.05 | Venn appears |
| 5 — Venn hold | 2.05 → 3.50 | **≈1.45s static hold** |
| 6 — Morph | 3.50 → 3.95 | Venn → barbell; rings fade up |
| 7 — Collapse to axis | 3.95 → 4.50 | Bulbs shrink to end caps, bar thins to the axis |
| 8 — Chips | 3.90 → 4.45 | Icon chips pop in, staggered |
| 9 — Expand | 4.55 → 5.20 | Chips expand into full pills, staggered |
| 10 — Context | 4.45 → 5.10 | Faded context pills fade in |
| 11 — Settle | 5.25 → 7.27 | Static |

Total: **≈7.27s**, of which ~5.25s is motion and the tail is a hold.

---

## Differences from the previous implementation

The previous version ran ~4.73s and was wrong in three structural ways:

1. **It started at the Venn.** The reference starts with the *complete
   ecosystem* and collapses into the Venn. That inversion is the single biggest
   mismatch — the reference is a system taking itself apart and rebuilding,
   not a system assembling from nothing.
2. **No morph.** The old version translated two circles apart and scaled them
   down, producing two separated ellipses. The reference keeps **one connected
   silhouette** that morphs: bulb–bar–bulb, with the centre thinning while the
   ends stay large. That is a shape change, not a transform.
3. **The Venn hold was 0.32s, then 2.0s.** The reference holds ≈1.45s *after*
   arriving from the collapse, and the arrival itself is preceded by ~0.45s of
   empty space.

---

## Notes on fidelity

- The "three circles" in the brief are **two overlapping circles** whose darker
  intersection reads as a third form. Confirmed at `t_02.00`–`t_03.50`: the
  outer edges are two circular arcs, and the middle is a lens, not a disc. The
  implementation keeps two shapes with `mix-blend-mode: multiply`, which
  reproduces the lens exactly and lets it narrow on its own during the morph.
- The lens disappears the moment the morph starts (`t_03.75` is uniformly
  dark), so the blend can be dropped at that point without a visible seam.
- Ring opacity in the reference is very low throughout; they never compete with
  the pills.
- The paragraph above the graph never animates.

---

## Implementation mapping

- **MorphSVGPlugin** (gsap 3.15.0, present in `node_modules/gsap`) tweens the
  two half-silhouettes: circle → bulb-and-tail → end dot. Two mirrored halves
  rather than one path, so the multiply lens survives the hold.
- **One paused GSAP timeline** owns the whole entry. It is created on
  IntersectionObserver entry, runs once, and calls `clearProps` on everything it
  touched when it finishes.
- The finished state is the **existing CSS resting state**, not a state the
  timeline builds. The timeline only controls how the graph gets there.
- Hover is gated on `data-settled`, which the timeline sets only on completion —
  so hover cannot fire mid-entry and none of its code is touched.
