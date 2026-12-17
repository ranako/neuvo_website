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


### Group 2 — rejected: deferring private preview code

A candidate removed the private color-picking/highlighting helper from the public initial module graph, loaded it only inside preview and prewarmed it from the admin. Functional fixture checks passed at all four widths: 200 content fields, 14 detected page-paint roles, text selection, color picking and hover highlighting. The initial test clicked before the mode-change acknowledgement; synchronizing to the existing field acknowledgement resolved that test race without changing product behavior.

However, exploratory single-load preview-ready observations increased from 498→672 ms (390), 855→991 ms (820), 566→976 ms (1440) and 920→942 ms (1920). These samples are not a statistically established real-world slowdown, but they do not establish non-regression either. The build also emitted overlapping helper chunks (11,523 and 4,792 decoded bytes), weakening the simple loading hypothesis. The candidate was rejected **before** claiming a public JS improvement. Original `SiteContent.tsx` and `AdminStudio.tsx` were restored byte-for-byte from the accepted Group 1 commit. The candidate source, build and observations are retained privately for review; no async-loading change or new error protocol remains in the product.

### Other plan groups — existing implementation retained

| Group | Evidence and decision |
| --- | --- |
| Video derivatives | Playback, dimensions and original hashes were verified. No new codec/remux candidate has met all visual/audio/device gates; retain the authored files and current metadata preload. |
| Scene scheduling | Offscreen/tab pause, parked/reused transition renderer and resource disposal already exist. Deferring the prewarmed renderer could delay the first route transition; no validated zero-regression improvement was established. No renderer, lighting, quality, pixel-ratio or animation settings changed. |
| Per-frame work | Software-renderer counters are diagnostic; they do not identify a safe hardware-GPU optimization or establish real-phone frame pacing. No speculative animation rewrites were made. |
| Additional caching | Repeat visits already transfer approximately 20–21 KB in the measured scenario. Preserve fresh Studio-driven HTML and the existing asset cache behavior instead of risking stale published edits for an unproven gain. |
| Memory | Twenty client transitions kept the expected two scene iframes on hero routes. Heap/cache growth is recorded, not labelled a proven leak or a resolved memory issue. No cache eviction or lifecycle rewrite was justified by this sample. |

The implemented production-code change is limited to the accepted lossless texture URL and matching cache-header entry. Broader groups are explicitly retained/deferred under the acceptance rules, not represented as completed optimizations. Physical Android, hardware GPU/battery behavior, field INP and signed-in save/publish/upload workflows remain unverified. No authentication, backend, environment or stored content changes were made.


## Final local verification

- Final production build passed after the rejected editor experiment was removed.
- All **128 public route/viewport comparisons** matched section/heading geometry, font properties, computed colors and visible content. Two initial text mismatches were the calendar provider's non-visible inline scrollbar CSS included by the old `textContent` collector; the collector/normalizer was corrected, raw evidence retained and screenshots left unmasked. No product change was made to the calendar.
- All **192 final screenshots** were compared with the baseline. **115 pairs were pixel-exact**. The 77 raw flags were reviewed as existing randomized relief/grain/model phase, swaying footer, cursor phase and entrance/reveal state. Additional controlled, settled before/candidate captures—with the saved original scene HTML, unchanged app code/content, an outside-viewport pointer and completed entrances—were pixel-exact in all eight checked static cases, including the archive reveal, Selected Work and narrow project buttons. Recordings retain ordinary motion; the controls exist only in the test harness.
- Original assets/styles remained intact (155 protected files; the scene HTML exception is strictly texture URL replacements). All **42 generated font files and 18 generated CSS files** matched the original production build byte-for-byte. Public app/component/library/hook source and dependency manifests remain unchanged from the pre-optimization checkpoint.
- Native flow checks passed for the 3D chrome material, autorotation and spin; project artwork expansion with project-only detail view; selected-project partial-scroll settling, rapid navigation replacement and wheel progression; responsive cleanup; and desktop/mobile menu behavior.
- Browser touch emulation passed programme navigation, keyboard logo rotation, tap-to-spin and touch dragging. CDP freeze/resume completed and the scene responded afterward. These checks do not certify physical Android behavior or actual OS background-tab behavior.
- All 32 no-JavaScript discovery checks passed, including unique metadata/JSON-LD, canonical URLs, sitemap, redirects, genuine 404s and private-route exclusions.
- Published revision **10** and draft revision **13**, including full bodies and settings, exactly match the pre-work snapshot. No saved data, uploads, fonts, authentication or environment variables changed.

The final local server serves the accepted lossless-asset version. The repository retains both original and derivative as required; the saving concerns visitor delivery, not repository disk size. No deployment or performance claim beyond the measured local asset/browser scope is implied.

## Rollback

Restore `public/hero-scene/index.html` and `next.config.ts` from checkpoint `7d763fa` (or reverse their product-file changes in `bc819d4`). The derivative may remain unused. This restores the previous delivery behavior without touching stored content, original assets, the earlier requested bug fixes or typography/animation settings. The rejected editor candidate is not part of the product commits.
