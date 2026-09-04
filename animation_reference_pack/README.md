# React animation reference pack

Source video: Screen Recording 2026-09-02 022335(1).mp4
Duration: ~7.27 s
Source resolution: 1918x780
Source frame rate: 30 fps

## Contents
- `frames_025s/` — full-resolution JPG reference frame every 0.25 seconds.
- `keyframes/` — higher-quality selected frames around major animation states.
- `keyframes_contact_sheet.jpg` — visual timeline of selected keyframes.

## Intended workflow
Use the keyframes as visual references while rebuilding the animation with React + SVG + GSAP. The goal is deterministic, responsive vector animation — not a video/GIF recreation.

## Suggested phase boundaries (approximate; Claude should verify against the reference frames)
- 0.00–1.25s: initial full composition / labels and pills visible.
- 1.25–1.75s: surrounding composition collapses/fades, leaving three central circular forms.
- 1.75–3.25s: central three-circle state holds.
- 3.25–4.50s: circles morph/stretch into horizontal connected shape; side nodes extend toward Brand/Product.
- 4.50–5.25s: internal nodes and pills/labels reconstruct.
- 5.25–7.27s: composition settles back to final state.

These timings are intentionally approximate. Use the frame sequence to tune the actual timeline.
