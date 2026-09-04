# Graph entry animation — frame-by-frame analysis

Source of truth: `C:\Users\ranas\Videos\Screen Recordings\refrence.mp4`
— 1966×1188, 30fps, **7.701s**.

Measured, not estimated. Frames were extracted at 8fps for the survey and at
30fps across the morph window, then profiled numerically: for every column of
every frame the vertical extent of the shape was measured, which gives bulb
radius, waist thickness and outer extent per frame rather than by eye.

Working files: `ref_v2/frames` (8fps), `ref_v2/morphfull` (30fps, 2.35–3.10s),
`ref_v2/tailfull` (20fps, 3.05–4.10s), `ref_v2/zoom` (upscaled crops).

---

## 1. Coordinate frame of the reference

| Quantity | Reference px |
|---|---|
| Graph axis, settled | x **341 → 1366** (span **1025**, half-span 512.5) |
| Axis / shape centre line | y **608** |
| End cap, settled | diameter 7 (r 3.5) |
| Venn circle radius | **117** |
| Venn centre-to-centre distance | **105** (d/r = 0.897) |
| Venn circle fill | `#434343` |
| Venn lens fill | `#262626` |

Scale to this project's 1440×700 canvas (axis half-span 524):
**k = 524 / 512.5 = 1.0224**.

So the reference Venn maps to **r ≈ 120**, centres **≈ 108 apart (offset 54)**.
The current implementation uses r 112 / offset 46 — slightly small, and
overlapping slightly too deep.

---

## 2. Whole-video timeline

| Ref t | What is on screen |
|---|---|
| 0.000 – 0.625 | **Page still scrolling.** The Works section leaves; the section heading and paragraph rise into place. The Venn is already rendered and travels up with the page. |
| 0.625 – 0.750 | Scroll settles. |
| **0.750 – 2.450** | **Two overlapping circles, completely static — 1.70s.** Labels: `Brand` in the left crescent, `Product` in the right, `Mastery Area` in the lens. All white, all inside the shape. |
| 2.450 – 2.550 | Circles slide apart; the lens dissolves; the union becomes one uniform `#434343` peanut. `Brand` / `Product` fade out, `Mastery Area` stays and drifts up. |
| 2.550 – 2.650 | Waist collapses from 91 to 8. Peanut → barbell. `Mastery Area` fades out of the shape. |
| 2.650 – 3.950 | Bulbs shrink and slide out to the axis ends; the waist is a hairline — it *is* the axis now. |
| 2.680 – 2.800 | `Brand` and `Product` fade back in **outside** the shape, at the axis ends. |
| **2.780 – 2.900** | **The separate `Mastery Area` label fades in above the axis**, at the crown of the graph. Distinct element from the one that was in the lens. |
| 2.820 – 3.350 | Icon chips pop in, staggered — small dark discs with coloured glyphs, scattered above and below the axis. |
| 3.350 – 3.550 | Fainter secondary dots appear. |
| **3.600 – 4.350** | Chips expand into pills, staggered. Order observed: `design systems`, `branding`, `app design`, `brand strategy`, `ui/ux design`, `web design`, `web app development`. |
| 4.350 – 4.400 | Settled. |
| 4.400 – 7.701 | **Static.** Nothing further animates. |

**The graph transition itself is 2.450 → 4.400 = 1.95s, preceded by a 1.70s
static hold of the Venn.** From first Venn to settled: **3.65s**.

The video's 7.70s length is that 3.65s plus 0.75s of scroll-in at the head and
3.30s of dead hold at the tail. There is no animation in either.

---

## 3. Morph geometry, measured per frame

Bulb radius `R`, half-thickness at the centre line `neck`, and the outer extent
of the silhouette. Reference px; the last two columns are converted to this
project's canvas (× 1.0224, centre 720,350).

| Ref t | R | neck | x0 → x1 | R (ours) | bulb offset (ours) |
|---|---|---|---|---|---|
| 2.350–2.450 | 117.0 | 105.0 | 693 → 1032 | 120 | 54 (circle) |
| 2.483 | 117.0 | 98.0 | 653 → 1070 | 120 | 94 |
| 2.517 | 117.0 | 96.5 | 633 → 1089 | 120 | 116 |
| 2.550 | 115.5 | 91.5 | 612 → 1110 | 118 | 137 |
| 2.583 | 106.5 | 56.5 | 585 → 1135 | 109 | 172 |
| 2.617 | 99.5 | 29.0 | 562 → 1158 | 102 | 203 |
| 2.650 | 92.5 | 8.5 | 539 → 1180 | 95 | 233 |
| 2.683 | 87.5 | 6.0 | 522 → 1196 | 89 | 255 |
| 2.750 | 77.5 | 4.5 | — | 79 | 310 |
| 2.850 | ~68 | 1.5 | — | 70 | 380 |
| 2.950 | 63.5 | 1.0 | — | 65 | 430 |
| 3.150 | 50.0 | 1.0 | — | 51 | 470 |
| 3.350 | 36.0 | 1.0 | — | 37 | 492 |
| 3.550 | 24.0 | 1.0 | — | 25 | 508 |
| 3.750 | 15.0 | 1.0 | — | 15 | 518 |
| 3.950 | 7.5 | 1.0 | — | 4 (cap) | 524 |

Two things fall out of this table:

1. **The waist collapses far faster than the bulbs shrink.** neck goes
   105 → 8 in 0.20s; R takes 1.5s to go 117 → 7.5. The snap and the long
   settle are two different eases, not one.
2. **The waist is wider than circle intersection would give.** At t 2.483 two
   circles of r117 with centres 183 apart intersect over a half-height of 73,
   but the measured waist is 98. There is a membrane bulging the join from the
   first frame of the morph — it is a metaball, not two sliding discs.

---

## 4. Shape of the silhouette

Not a rectangle, not `scaleX`, not two separated ellipses.

At any moment it is **one connected form**: a round bulb at each end whose inner
side pulls into a long smooth taper, meeting a thin bar at the centre. At
t 2.750 the ends read as teardrops. The outer half of each bulb stays a true
circular arc the whole way through — only the inner side deforms.

`zoom/venn_021.png` (t 2.500) and `zoom/venn_022.png` (t 2.625) are the two
frames that define it.

---

## 5. `Mastery Area` appears twice, as two elements

Confirmed. They are never on screen at the same time:

| | In the lens | Above the axis |
|---|---|---|
| Position | centre of the graph, inside the shape | crown of the graph, above the axis |
| Colour | white, on the dark lens | dark, on the page ground |
| Visible | 0.750 → 2.600 | 2.780 → end |
| Size | large | small |

The upper label fades in **while the bulbs are still shrinking** — before the
graph has finished reconstructing, and before any pill has expanded.

---

## 6. The "graphic / image element" is the hover card, not entry animation

`zoom/card_395.png` settles this. At t 3.950:

- the mouse cursor is a **pointer/hand**, sitting on the `app design` pill;
- that pill is rendered in its **hover state** — lighter fill, `→` revealed;
- the graphic is the **hover preview card** for that service, rotating in.

It tracks the cursor for the rest of the recording: it disappears at t ≈ 4.617
when the cursor leaves the pill, and at t ≈ 4.95 the cursor moves onto
`web app development`, which then lights up the same way.

So it is the existing hover interaction, captured incidentally because the
recording's cursor happened to rest on a pill as it appeared. It is **not** part
of the entry animation and is not being built into the entry timeline — doing so
would mean touching the hover system.

---

## 7. What the reference's settled state is not

The reference settles to seven pills, `Brand`, `Product` and `Mastery Area`, on
bare white. No dotted rings, no faded context nodes.

This project's settled state has both, by earlier decision. **The final state is
not being changed** — only the route to it.

---

## 8. What this means for the current implementation

| | Current | Reference |
|---|---|---|
| Opening | full ecosystem holds 1.25s, then collapses | **no such phase** — it opens on the Venn |
| Venn hold | 1.45s | 1.70s |
| Morph | circle → bulb + constant-thickness bar → dot | circle → merged peanut → teardrop barbell → axis, waist and radius on separate curves |
| Lens | `mix-blend-mode: multiply` | a distinct darker fill, `#262626` on `#434343` |
| Upper `Mastery Area` | fades in with the axis and rings | fades in during the bulb shrink, before the pills |
| `Brand` / `Product` | fade in with the axis | fade out of the shape, then back in outside it |
| Total | 7.27s | 3.65s of graph animation |

The opening hold-and-collapse came from the older `frames_025s/` pack, which was
a recording that began in the settled state. This recording shows the section
being scrolled to for the first time, and there is no such phase in it.


---

## 9. What was built, and how closely it fits

`graphEntryTimeline` in `components/system/useSystemEntry.ts`. One paused GSAP
timeline, built on IntersectionObserver entry, played once, disposed. 3.80s.

| Our t | Ref t | Beat |
|---|---|---|
| 0.00 | 0.75 | Venn fades up |
| 0.25 – 1.70 | 1.00 – 2.45 | static hold |
| 1.70 | 2.45 | circles part, lens dissolves |
| 1.80 | 2.55 | waist snaps |
| 1.90 – 3.20 | 2.65 – 3.95 | bulbs shrink and slide to the caps |
| 1.93 | 2.68 | Brand / Product return outside the shape |
| 2.03 | 2.78 | the second Mastery Area label, above the axis |
| 2.07 – 2.60 | 2.82 – 3.35 | icon chips, staggered |
| 2.85 – 3.60 | 3.60 – 4.35 | pills expand, staggered |

Measured in the browser by scrubbing the timeline and reading `getBBox()`,
against the reference table in section 3:

| Our t | radius error | separation error |
|---|---|---|
| 1.90 | 0 | 0 |
| 2.00 | −2 | +2 |
| 2.10 | −4 | −5 |
| 2.20 | −3 | −8 |
| 2.40 | −1 | +13 |
| 2.60 | +2 | +19 |
| 2.80 | +2 | +14 |
| 3.00 | +1 | +5 |
| 3.20 | 0 | 0 |

Worst case: 4 units of a 120-unit radius, 19 of a 291-unit travel.

Three eases, because one does not fit. Separation runs on `power3.out`;
radius runs `power1.out` for its first 0.3s and then linear; the waist is a
separate short `power2.out`. GSAP's `power4` is quintic, not quartic — using it
for separation ran the bulbs ~30 units ahead of the reference through the
middle of the shrink.

### Things found while building it

- **The two halves cannot share an edge.** Butting them on the centre line left
  a visible antialiasing seam down the merged shape; they now overlap by 1.5
  units, hidden inside each other.
- **The taper handles have to be asymmetric.** Equal handles gave a continuous
  swell from waist to bulb — an hourglass. The reference turns tightly out of
  the bulb and runs nearly flat into the centre. 0.28 at the bulb, 0.70 at the
  join.
- **`clearProps: 'all'` is wrong here.** It wipes every inline declaration,
  including the `--lx`/`--ly` and `--mx`/`--my` custom properties the components
  set to position themselves, which left Brand, Product and Mastery Area stacked
  in the top-left corner of the field. Only the properties the timeline wrote
  are cleared now.
- **MorphSVGPlugin is no longer used or shipped.** A generator hits the measured
  geometry exactly at every frame, where interpolating between keyframe paths
  invents the in-between shapes. Removing it took the page from 232 kB to
  227 kB first-load JS.

### Verified after the change

- Final state byte-identical: label columns
  `56.67 / 167.25 / 78.17 / 154.56 / 83.92 / 164.91 px`, all six core and eight
  context nodes at opacity 1, no inline styles left behind, `data-entry`
  removed, `data-settled` set.
- Hover unchanged: icon `opacity 1 / scale 1.08`, label `−5px`, arrow `1`,
  cards `−4°` / `+8°`, pill lift `−2px`, `transform 0.18s`.
- Heading, paragraph and section layout untouched.

---

## 10. Visual matching loop — what the frame comparison changed

Run against `animation_match_loop_pack/`. Tools kept in
`animation_match_loop_pack/tools/`: `pair.py` builds a current-over-reference
crop aligned on each capture's own canvas scale, `profile.py` prints the
silhouette's half-height against distance from the bulb centre in units of R,
for both at once.

Three things the earlier pass had wrong, all found by measuring rather than
looking:

### The bulbs were spindles, not circles

The taper's control handles were proportional to the distance from the bulb to
the centre, so at full separation they were ~130 units long and swept the curve
across the whole half-span. The bulbs read as paisley teardrops with a taper
roughly 3.7x too long.

The reference is a near-complete circle with a short neck and a straight bar.
Solving `sin(phi) = neck / R` for where the bar leaves the circle produces
exactly that, and collapses to the exact Venn for free — no `rel` parameter and
no special case. Measured taper profile after the fix, half-height as a
fraction of R:

| d from bulb centre | ours | reference |
|---|---|---|
| 0.4 R | 0.96 | 0.97 |
| 0.7 R | 0.81 | 0.85 |
| 1.0 R | 0.50 | 0.55 |
| 1.3 R | 0.31 | 0.32 |
| 1.6 R | 0.21 | 0.19 |
| 2.0 R | 0.13 | 0.09 |
| 2.6 R | 0.07 | 0.04 |

Within 0.05 R at every sample, straddling rather than trailing. Bulb radius
72.8 canvas units against the reference's 72.6.

### Separation was up to 78 units too wide

`off` had been derived from the silhouette's outer extent. That is wrong from
rel 0.23 onward, because the Brand and Product labels fade in on the same row
as the bar and become the outer extent. Re-measured as the distance between the
two bulb CENTRES — each the column with the tallest run of dark pixels — which
no label can affect.

### Eases could not fit three curves at once

Radius, separation and waist run on unrelated curves. Replaced the three tweens
with `MORPH_TRACK`: the measured values every 0.1s, sampled with Catmull-Rom
off a single linear playhead. The morph now has no fitted easing at all.

### Also corrected

- **Two axes at once.** The red dotted axis arrived at rel 0.35, under a dark
  bar still 60 units thick. Moved to rel 1.25, so the bar hands over as it
  reaches the caps.
- **Chips were full-grown too early.** The reference's nodes are barely 20
  units across at rel 0.6. Start scale 0.4 (was 0.7) over 0.45s (was 0.3).
- **Venn geometry.** Offset 54 -> 52 (measured span 338 at r118 -> d 102), and
  the labels 26px -> 23px, which were 18% larger than the reference's.

### Known, deliberate divergences

- **The rings.** The reference never shows them; this project's resting state
  does. They now arrive last and slowly, under the finished composition.
- **Context nodes.** The reference's secondary marks are small dots; ours are
  labelled placeholder pills. Timing matches (rel 0.90); appearance is ours.
- **Chip silhouette.** Ours is a pill with the label column collapsed, so it is
  wider than tall; the reference's is a circle. That width is resting-state
  padding and was left alone.
- **Absolute alignment.** Our morph starts about 0.5s earlier than the
  reference's in the side-by-side, because each site triggers at a different
  scroll position. The pack's README says not to align on that; every beat is
  matched relative to the morph start instead.
