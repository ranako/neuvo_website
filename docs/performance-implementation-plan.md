# Performance implementation plan — 17 December 2026

## Contract

Keep every route, layout, font, visible image, model, interaction and animation. Optimize when work happens and how assets are delivered; do not remove effects, lower animation frame rates, simplify models or silently reduce visible quality. This document is a plan, not a claim that these optimizations have shipped.

## Findings from this repository

- The showreel source is 6.43 MB, the hero relief PNG 3.06 MB, the intro video 1.27 MB. These are file sizes, not an assertion that every visitor downloads them completely. Other large assets may be unused; prove request paths before touching them.
- Next already generates AVIF/WebP images and optimizes imports for Three, GSAP and Motion. Do not add duplicate image pipelines or replace libraries without bundle evidence.
- The hero already pauses its renderer outside the viewport and on hidden tabs, disposes replaced models/textures, and adapts pixel ratio. Preserve these protections and look for duplicate or inactive scenes rather than weakening visible rendering.
- Lenis shares GSAP's ticker and updates ScrollTrigger. Selected Work also drives native scroll through GSAP while locking Lenis. Incoming momentum, keyboard or scrollbar movement could leave a fractional reveal; the targeted fix completes that reveal after input stops and explicitly redraws the final state. Interrupted tweens release their lock.
- Navigation uses backdrop blur. Keep its blur radius static; never animate the filter or promote every page element to a permanent GPU layer.
- Browser resource observations are saved privately under `.impeccable/review/performance-resource-baseline.json`. They include iframe resources separately. Cross-origin transfer values can be unavailable; cache, intro skipping and software rendering affect the sample. It is not a real-device FPS benchmark.

The sampled returning homepage (intro skipped, desktop, unthrottled) recorded about 0.95 MB known transfer in the parent and 3.31 MB in the visible scene, of which the relief was 3.06 MB. A second scene loaded cached modules. Zero reported transfer does not mean zero initialization/CPU cost. These are one-run diagnostic observations, not general traffic averages.

## Ordered implementation

| Priority | Change and reason | Implementation | Acceptance |
| --- | --- | --- | --- |
| P0 | Establish trustworthy budgets | Record cold first visit, returning visit, navigation and full-scroll traces on desktop and a real midrange phone. Include intro, 3D, video, menus, gallery and admin separately. Track transferred bytes, JS parse time, long animation frames, LCP, INP, CLS and GPU/memory trends. Use medians of at least three comparable runs. | Baselines retained with device/network/cache conditions; no invented savings or Lighthouse-only claims. |
| P1 | Deliver media efficiently | Audit actual requested images and `sizes`; use current Next optimization and cache results. Test lossless compression of the 3.06 MB relief first. Keep source artwork and texture resolution. For video test fast-start packaging and additional browser-supported codecs at the same dimensions/frame rate; select only after visual/audio comparison. | Identical crop, layout, texture detail and animation timing; no video startup regression; measure byte savings before shipping. |
| P1 | Schedule heavy scenes and media | Inventory hero, route-transition model, footer canvas and embedded scheduler. Reuse cached assets. Prepare below-fold media shortly before it is needed, pause only fully hidden work and resume without timeline jumps. Avoid eagerly initializing dormant transition scenes; warm them in idle time before navigation becomes likely. | No blank first frame, missing transition, delayed audio control or jarring resumed motion. Verify first/fast navigation and repeated visits. |
| P1 | Reduce route JavaScript | Generate a bundle/import-chain report with tooling compatible with installed Next 15. Split admin-only editor/media/font tools from public routes; lazy-load interaction-only libraries with existing fallbacks. Review icon imports and unused animation modules using actual bundles. Keep server-rendered public copy. | Public JS is smaller; all editors, overlays and route transitions remain ready when requested; SEO output unchanged. |
| P2 | Reduce per-frame CPU and paint | Trace active effects, cache stable DOM references, batch measurements before writes and avoid React state updates for every animation frame. Verify teardown on route/media-query changes. Audit full-screen blur/shadows and excessive `will-change`; preserve their appearance. | Fewer long frames and less main-thread/paint time on the same device, with identical paths, easing, cadence and visual output. |
| P2 | Improve cache reuse safely | Use versioned asset URLs before adding long immutable caching. Cache derived image variants and static scene modules; keep published Studio content fresh and admin/auth private. Audit duplicate same-origin/cross-iframe downloads before changing headers. | Repeat visits transfer fewer bytes; published edits appear promptly; no stale assets or private caching. |
| P3 | Prove memory stability | Repeat route transitions and gallery navigation 20 times, monitor scene/texture/listener/ticker counts and memory trends, then repair verified leaks only. | No unbounded growth, orphaned render loops, stuck scroll locks or broken return navigation. |

## Additional rules: assessment and application

The added rules are appropriate and become mandatory acceptance criteria. They prevent performance gains from concealing visual regressions. Three measurement distinctions are essential:

1. Random trails, grain, rotating chrome and video cannot be judged by raw pixel equality at arbitrary times. Compare equivalent states with synchronized scroll, video time, model pose and random seed where test controls permit. Any deterministic controls must be test-only. Also record the ordinary unmodified animation so screenshots cannot conceal altered timing or behavior. Mask no affected content to make a comparison pass; document legitimate renderer noise and inspect it manually.
2. Laboratory interaction timings support diagnosis but do not establish population-level INP. Record scripted interaction latency separately. Use field INP only when a sufficient, consent-compatible real-user sample exists. Mark missing measurements as unavailable, never zero.
3. GPU time and memory are not consistently exposed across browsers. Use device/browser traces where supported; report renderer, hardware acceleration, device temperature and instrumentation limits. A software-rendered headless run cannot certify Android GPU performance.

## Phase 0 — checkpoint and reproducible baseline

This phase starts only after implementation is authorized. No optimization is authorized by this document alone.

- Review the working tree, identify existing requested fixes, then create a named Git checkpoint before optimization. Record its commit SHA and published Studio revision. Preserve unrelated work and keep private document snapshots out of Git.
- Fix the content revision, font/media versions, browser version, viewport height, device scale factor, network and cache state for each comparison. Record first-visit intro separately from returning visits. Do not compare a development server to an optimized production build.
- Inventory all accessible routes and interactive states. Capture baseline screenshots AND recordings before modifying each affected area at widths 390, 820, 1440 and 1920 pixels. Include expanded navigation, programme hover/focus, project opening, Selected Work forward/reverse, hero-to-video, story scroll writing, 3D interaction, forms and footer.
- Record cold and warm visits plus client navigation/full scroll in at least three comparable production-build runs. Retain raw results and median/range, not only an aggregate score.

| Measurement | Baseline method | Budget rule |
| --- | --- | --- |
| Total and repeat-visit transferred bytes | Browser network records including iframe resources, redirects and video range requests; separate cold/warm caches | Set byte targets after observing actual requests; cached zero-transfer requests may still incur CPU work. |
| Initial JavaScript | Delivered compressed bytes, decoded size and route import chains | Reduce measured initial delivery without deferring an immediately needed interaction. |
| JS parse/execution | Browser performance traces with matching scripts/scenarios | Compare the same device and trace settings; account for instrumentation overhead. |
| LCP / CLS | Observed navigation entries, layout-shift records and traces | Maintain or improve measured baseline; inspect whether canvas/video content makes the metric incomplete. |
| Interaction latency / INP | Reproducible menu/gallery/form interactions; field INP separately when available | No interaction regression hidden by a smaller bundle. Do not label one scripted click as field INP. |
| Long animation frames | Supported browser entries and trace attribution during identical sequences | Compare counts, duration and blocking work; use frame traces where the API is unavailable. |
| Memory | Repeated 20-cycle route/gallery scenarios, heap trends and renderer resource counts | No sustained growth after comparable cleanup/settling; a single heap reading is not proof of a leak. |
| GPU/rendering | Hardware-accelerated device traces, frame pacing and rendering workload where available | No visible stutter or quality reduction; state unavailable GPU counters explicitly. |

Do not set percentage savings until this baseline exists. Select each group's target metric, numerical budget and allowed measurement noise before coding that group. Treat a result inside run-to-run noise as inconclusive and retain the existing implementation until a benefit is demonstrated.

## Phase 1 — asset delivery, originals preserved

Start with lossless texture/image derivatives and cache/delivery opportunities confirmed by the baseline. Keep source files byte-for-byte unchanged. Give every derivative a separate, versioned filename and record source/derivative hashes, dimensions, format, color profile and alpha behavior.

Compare textures in the actual lit 3D scene as well as standalone; inspect transparency, color accuracy, edge detail and grain at all four widths. Compare video dimensions, frame rate, duration, playback cadence, seeking and audio sync. No geometry reduction, resolution reduction, frame-rate reduction or visible quality loss is allowed. Lossy or alternate-codec candidates are optional experiments, not presumptively acceptable replacements. Measure real network transfer, not just disk size. Switch the production URL only after every asset gate passes; otherwise keep the original URL.

## Phase 2 — scene scheduling and JavaScript

Apply the ordered P1 groups individually, based on baseline evidence. Separate scene initialization, media preparation and route splitting into reversible commits. Preserve visible frame rate, transition readiness and timeline continuity. Check immediate interaction before idle warm-up, rapid route changes, history navigation and returning to a previous page. Never use lazy loading that causes a blank canvas or delayed project transition.

## Phase 3 — frame work, cache and memory

Apply P2/P3 groups only where traces show a bottleneck. Retain original GSAP durations, easing, paths, scroll thresholds, colors, geometry and interactive responses. Preserve the existing mobile quality policy; do not lower its limits as an optimization. No unrelated refactors or unnecessary dependencies. Build and run regression checks after every major group, not just at the end.

## Real-device gate

Where available, use a physical midrange Android device and record its exact model, Android/browser version, refresh rate, network and thermal/battery conditions. Test 3D rendering, video startup/playback, touch/scroll, navigation, memory stability, background/foreground and back/forward return behavior. Desktop mobile emulation supplements this gate; it does not replace it.

If no device is available, record that limitation and leave mobile-sensitive changes provisional rather than describing them as fully accepted. Asset byte savings alone cannot establish that renderer scheduling behaves correctly on a phone.

## Group acceptance and release

Each group gets an evidence record: checkpoint, changed files/assets, baseline/candidate measurements, four-width screenshot diffs, aligned recordings, manual review notes, functional results, console errors, production build result and rollback commit. Automated comparisons flag changes for review; no unexplained visual difference is accepted. Avoid broad pixel tolerances that hide layout, text, color or image regressions.

Accept a group only when ALL conditions pass:

- A repeatable improvement is measured against its comparable baseline.
- Functionality, layout, typography, colors, images and 3D appearance remain equivalent.
- Animation timing, cadence, scroll and hover/navigation behavior remain equivalent.
- No new console errors occur and the production build succeeds.
- Required real-device checks are complete, or the group remains explicitly provisional.

If any condition fails, document the evidence and reject/revert the group. Keep the existing production implementation. Deploy only accepted groups and repeat production smoke checks after deployment; do not batch an inconclusive optimization with a successful one.

External booking submission and signed-in publishing need controlled sessions; do not submit real messages/bookings or publish content to obtain metrics. Use authorized test data and report any untested workflow. The broad performance work remains planned, not implemented. Earlier navbar and Selected Work fixes are separate requested changes and are not evidence of performance gains.

## Research

- [Next.js lazy loading](https://nextjs.org/docs/app/guides/lazy-loading): defer client libraries until needed; adapt examples to the installed version.
- [Next.js package bundling](https://nextjs.org/docs/app/guides/package-bundling): inspect import chains before removing or splitting dependencies.
- [web.dev video performance](https://web.dev/learn/performance/video-performance): choose preload and poster behavior according to when playback is needed; do not blindly disable preload on a scroll-entering showreel.
- [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/): distinguish scroll progress, refreshed geometry and animation updates.
- [Long animation frame timing](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing): attribute slow frames instead of assuming every animation library is expensive.


## Execution record

See [measured results and acceptance decisions](performance-results.md). The baseline and browser verification are recorded; the lossless relief derivative is accepted locally. The private-helper loading experiment was rejected and restored. Other proposed groups retain their existing implementation because a measurable, fidelity-preserving improvement was not established in this pass. Physical Android and hardware GPU results remain unavailable. This status does not represent every proposed optimization as implemented.
