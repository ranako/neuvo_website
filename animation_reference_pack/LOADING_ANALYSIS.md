# Intro loader — reference analysis

Source: `loading.mp4` — 1920×1080, 30fps, **131 frames, 4.373s**, H.264 +
AAC stereo 48kHz. Copied to `public/videos/loading.mp4`.

Measured numerically from every frame, not read off a contact sheet. Frames
were extracted with `ffmpeg -fps_mode passthrough` and each one classified
pixel by pixel.

---

## 1. Whole video

| t | Content |
|---|---|
| 0.00 – 0.13 | black |
| 0.13 – 1.50 | `NEUVO HAUS × CREATIVE DESIGN studio` lockup resolving out of a glitch |
| 1.50 – 2.20 | large organic red waves sweep in over black |
| 2.20 – 3.17 | full red field, `welcome to our studio` typed in white, centred |
| **3.17 – 4.17** | **the stepped exit — red replaced by black** |
| 4.17 – 4.37 | pure black, nothing moving |

Flat colours, sampled from the fields themselves:

| | |
|---|---|
| Red field | `#e4110b` |
| Black field | `#000000` |

The source animation is **25fps** conformed to 30fps — every fifth frame is a
duplicate (102≡103, 107≡108, 112≡113, 117≡118, 122≡123). All timings below are
taken from the unique frames.

---

## 2. The exit is not a diagonal wipe

It reads as a diagonal staircase, but it is not one shape moving.

Scanning each row for where the leading black run ends, the boundary only ever
lands on **exact multiples of 274px**, and 1920 / 274 = 7.007. The frame is
divided into **seven equal columns**.

Per-column fronts, measured down the centre of each column (px of black from
the top, 1080 = column fully covered):

| f | t | col0 | col1 | col2 | col3 | col4 | col5 | col6 |
|---|---|---|---|---|---|---|---|---|
| 97 | 3.200 | 8 | 2 | 2 | 2 | 2 | 2 | 2 |
| 100 | 3.300 | 80 | 8 | 2 | 2 | 2 | 2 | 2 |
| 102 | 3.367 | 318 | 80 | 8 | 2 | 2 | 2 | 2 |
| 105 | 3.467 | 755 | 318 | 80 | 8 | 2 | 2 | 2 |
| 107 | 3.533 | 983 | 755 | 318 | 80 | 8 | 2 | 2 |
| 110 | 3.633 | 1068 | 984 | 755 | 318 | 80 | 8 | 2 |
| 112 | 3.700 | 1080 | 1068 | 984 | 755 | 318 | 80 | 8 |
| 115 | 3.800 | 1080 | 1080 | 1068 | 984 | 755 | 318 | 80 |
| 117 | 3.867 | 1080 | 1080 | 1080 | 1068 | 983 | 755 | 318 |
| 120 | 3.967 | 1080 | 1080 | 1080 | 1080 | 1068 | 984 | 756 |
| 123 | 4.067 | 1080 | 1080 | 1080 | 1080 | 1080 | 1068 | 984 |
| 126 | 4.167 | 1080 | 1080 | 1080 | 1080 | 1080 | 1080 | 1080 |

Every column runs the **same** vertical top-to-bottom wipe, offset in time. The
staircase is what seven staggered vertical fronts look like together.

| | |
|---|---|
| Columns | **7**, each 1920/7 = 274.3px |
| Per-column travel | 0 → 1080px in **0.500s** |
| Stagger | **0.0833s** (2.5 frames @30fps, 2 frames @25fps) |
| Direction | front moves **down**; columns fire **left → right** |
| Total | 0.500 + 6 × 0.0833 = **1.000s** (3.167 → 4.167, confirmed) |

### Edge treatment

Hard. Sampling across a leading edge at full resolution gives
`#000000 → #030000 → #3e0c0a → #d81411 → #e4110b` over about 4px — plain
antialiasing. **No motion blur, no feather, no glow.** The soft dark-red blocks
visible on a contact sheet are the thumbnail downscaler smearing a sharp edge
that travels ~165px per frame at mid-wipe.

---

## 3. The easing

One column's front, normalised over its 12 source-frame intervals:

| x | 0 | .083 | .167 | .25 | .333 | .417 | **.5** | .583 | .667 | .75 | .833 | .917 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| y | .002 | .007 | .030 | .074 | .154 | .294 | **.504** | .699 | .830 | .910 | .959 | .989 | 1 |

Symmetric — it crosses the halfway point at exactly halfway — and **sharp**: it
peaks at about 2.3× linear speed, where the CSS `ease-in-out` keyword peaks at
1.8× and `easeInOutCubic` at 2.0×.

Fitted: **`cubic-bezier(0.62, 0, 0.38, 1)`**.

This is the detail that makes the motion read as intentional rather than as a
template. A stock `ease-in-out` on the same geometry is visibly softer.

---

## 4. Reversing it for the reveal

The loader ends on pure black. The curtain columns are pure black. So swapping
the finished video for the columns at `ended` changes nothing on screen, and
the retraction that follows is a direct continuation.

Reversing the ending exactly:

| | Reference ending | Reveal |
|---|---|---|
| Front | travels **down** from the top | retracts **up** to the top |
| Column order | left → right | **right → left** |
| Per column | 0.500s | 0.500s |
| Stagger | 0.0833s | 0.0833s |
| Easing | `cubic-bezier(0.62, 0, 0.38, 1)` | same |
| Total | 1.000s | **1.000s** |

Time-reversing the reference gives column 6 starting first (it finished last)
and column 0 finishing last — right to left.

Implemented as `transform: scaleY(1) → scaleY(0)` with
`transform-origin: top`, which is the same silhouette as animating a height or
a `clip-path` inset but stays on the compositor: no layout, no paint, seven
solid layers moving on the GPU.

**1.000s, not the 0.5–0.9s suggested.** That is what the reference measures,
and the brief deferred to the frame analysis where it disagreed.
