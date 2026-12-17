# Performance work — evidence and decisions

Checkpoint: `e07d82351cecb2a81c14f4bacea9e4237a877d82`. The earlier navigation tint and Selected Work bug fixes are included in this checkpoint and are not counted as performance savings. The baseline uses the local production build, published content revision 10 and draft revision 13. Test tooling is isolated in a separate commit.

## Baseline

- 32 public routes at 390×844, 820×1180, 1440×1000 and 1920×1080: 128 route/viewport captures, 192 PNG screenshots including section and menu states, plus four continuous browser recordings.
- Separate first-load intro, showreel playback, route/history/project transition, guest admin sign-in and contact-field recordings at all four sizes. No form was submitted and no draft/published content was changed.
- Three cold-network returning visits (intro skipped) and three warm visits at each width: 24 measurements. First-visit intro behavior is recorded separately. Cold network does not imply a cold OS/browser compiler cache.
- Original asset and stylesheet SHA-256 hashes retained privately for 156 files.

| Width | Cold transfer median | Warm transfer median | Cold JS transfer median | Cold LCP median | Cold CLS median |
| --- | ---: | ---: | ---: | ---: | ---: |
| 390 | 4,169,302 B | 21,366 B | 655,841 B | 1,452 ms | 0.014119 |
| 820 | 4,168,688 B | 21,366 B | 655,841 B | 1,124 ms | 0.000902 |
| 1440 | 4,185,944 B | 20,153 B | 659,658 B | 928 ms | 0.000357 |
| 1920 | 4,185,929 B | 20,153 B | 659,645 B | 1,172 ms | 0.000473 |

Transfer counts include observed response framing and same-origin embedded scene requests; raw iframe resource entries are retained separately. Initial values use a fixed observation window after loading. They are controlled local-browser diagnostics, not live-site field averages or a speed guarantee.

Chromium 145 uses ANGLE/SwiftShader software rendering in this environment. No physical Android phone is available (confirmed by the user). GPU counters, phone battery/thermal behavior and real-device frame pacing remain unverified. Field INP is unavailable; recorded interaction durations are laboratory observations, not population INP. CDP V8 compile/script counters and renderer heap snapshots are retained, but script duration includes animation work, and cumulative warm counters must be read relative to the previous visit. Heap snapshots are not total browser/GPU memory. No CPU/FPS/INP improvement is claimed from these samples.

## Acceptance budgets set before optimization

1. Asset group: the derivative must be smaller than the 3,064,469-byte source, retain dimensions/metadata/color/alpha behavior and every decoded pixel, and reduce actual cold HTTP transfer in paired runs. Keep original source and existing cache policy. No timing, shader, geometry or quality setting may change.
2. Public JavaScript group: reduce measured initial JavaScript delivery beyond observed byte-count noise, do not request private preview tools on public routes, and pass draft/field/color selection and preview-readiness tests. Preserve synchronous public custom-paint rendering. Revert if preview behavior or immediate interaction fails.
3. Every group: production build, no new browser errors, four-width visual review, functional flow checks and original asset/style integrity. Investigate raw screenshot differences rather than applying a broad pass threshold. Ordinary model rotation, grain, orbiting pills and video phase must be distinguished from output changes; no affected content is masked.

Raw evidence lives locally in `.studio/performance/` and is intentionally excluded from Git. It contains recordings, screenshots, resource records, timing/counter samples, source hashes and private content revision snapshots. See `docs/performance-implementation-plan.md` for the full workflow and research.

## Group decisions

### Group 1 — accepted locally: lossless relief delivery

Original retained: `public/hero-scene/ivory-bird-relief.png` (3,064,469 bytes). Derivative: `public/hero-scene/ivory-bird-relief.lossless.2ddd3246b681.png` (2,570,419 bytes). Savings: **494,050 bytes (16.12%) on this texture**, with the same 1672×941 dimensions, RGB color space, density and alpha behavior. Normal-orientation EXIF metadata written by the encoder has no rendering effect; both native and Chromium decoded RGBA hashes match exactly. Hashes are recorded in `docs/relief-asset-manifest.json`.

Three uncached HTTP comparisons each measured 3,064,816 bytes for the original versus 2,570,766 bytes for the derivative: exactly 494,050 bytes saved per request, including identical response-overhead conditions. Both URLs use the existing one-hour/stale-revalidate cache policy. The original URL remains available. Only the default relief URL changes; custom uploaded backgrounds remain untouched.

| Width | Baseline cold transfer median | Group 1 cold transfer median | Warm transfer |
| --- | ---: | ---: | --- |
| 390 | 4,169,302 B | 3,674,904 B | Effectively unchanged (21,366 → 21,365 B) |
| 820 | 4,168,688 B | 3,674,670 B | Effectively unchanged (21,366 → 21,365 B) |
| 1440 | 4,185,944 B | 3,688,151 B | Effectively unchanged (20,153 → 20,152 B) |
| 1920 | 4,185,929 B | 3,687,527 B | Effectively unchanged (20,153 → 20,152 B) |

These are three-run medians under the same local observation protocol. CDN module traffic varies slightly, so the isolated texture comparison establishes the exact asset saving. First-party initial JS stayed effectively unchanged (410,622 → 410,623 bytes); this group does not claim JS savings. LCP and long-frame values vary with local/software-rendering conditions; the 1920px warm LCP median rose from 588 to 756 ms while ranges overlapped. No causal LCP, FPS, INP or hardware GPU improvement is claimed. Full ranges and counters are retained in `group-1/summary.json`.

Acceptance evidence: production build passed; 24 repeated measurements; four affected-homepage viewport comparisons with **zero geometry/type/color differences**; 28 screenshot comparisons and four normal visual recordings; four intro/route/history/project/contact-flow recordings with no console errors. Five screenshot pairs were pixel-exact, including all four Selected Work views. Remaining raw differences were reviewed without masks: 12 relief/grain/model-phase views, four animated cursors confined to x=0–20/y=584–615, three lower-edge footer animation strips beneath unchanged testimonials, and four swaying-footer views. The compression itself is proven pixel-exact in the browser, not inferred from a screenshot tolerance.

All original asset/style hashes remain unchanged except the scene HTML, whose source diff is strictly the three default texture URL substitutions. No shader, lighting, motion, quality, geometry, font, video or layout settings changed. The baseline memory diagnostic retained two scene iframes per tested hero route through 20 transitions; home heap samples after forced GC were 15.14, 15.76, 16.12 and 16.36 MB over four cycles. This limited upward/cache trend is recorded, not presented as proof of no leaks or a memory improvement.

Further groups remain unaccepted until their own measurements and regression checks pass.
