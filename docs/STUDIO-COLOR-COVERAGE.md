# Studio color coverage

This is a scoped extension of the existing Studio and public site. `DESIGN.md`, `.impeccable/design.json` and `PRODUCT.md` remain the established design and product records. The paper and olive defaults, type families, page layouts and retained Works hero remain in place. The task brief is `.impeccable/briefs/studio-color-coverage.md`.

## Editing model

The shared semantic palette remains the first choice for site identity. **Page & section colors** covers additional authored local CSS paints, inline paints, supported SVG fills/strokes and named project artwork surfaces. Choose the preview page, filter by section, search, or select an area with **Find colors in preview**. Hover/focus highlights and **Show in preview** help identify affected elements before editing. Repeated matching inline/SVG colors are grouped within their section rather than producing a field for every letter or path.

Discovery waits for the actual preview draft. Registered controls remain available while editing, even if a value changes which paint is currently visible. Page switching resets the page's discovery state. Discovery is based on rendered elements and paints with observable effects; open hidden menus or page states to expose their colors. A selector reused on another route can share its override there.

Reset deletes the selected override; CSS fallbacks restore the original paint. Transparency is retained from the authored paint, while the editable value is an opaque six-digit hex color. Raster artwork, video pixels and embedded scene rendering are separate: replace media or use the scene controls. Fonts and URL values are protected from paint discovery. This is not an arbitrary CSS editor.

The organization of reusable values and groups draws on [Webflow's Variables documentation](https://help.webflow.com/hc/en-us/articles/33961268146323-Variables). This is workflow inspiration, not a copied visual design or a claim that this Studio implements Webflow's broader variable features.

## Persistence and runtime

- `lib/studio/paint-colors.ts` binds supported literal paints in accessible local stylesheet rules, inline styles and SVG attributes to CSS variables. Hashed `--studio-paint-<id>` names derive from selector, property and original paint rather than compiled bundle names. Inline/SVG identity uses a stable section/element grouping.
- `lib/work-presentation.ts` exposes the existing project-specific grounds as `--studio-project-<slug>` variables with their original per-project fallbacks. These affect the surface behind artwork, not the artwork pixels.
- Overrides use the existing `brand.colors` object in the Studio document. `lib/studio/schema.ts` accepts existing semantic roles, safe paint/project prefixes and six-digit hex values only. There is no new database table or free-form stylesheet field.
- `components/studio/SiteContent.tsx` runs discovery in the private draft preview. Public pages run the same paint binder when a saved custom paint override exists; named project variables resolve directly through their fallbacks or saved values. Ordinary public loads without custom paint overrides do not need discovery.
- `PageColorEditor.tsx`, `AdminStudio.tsx` and `color-preview.ts` connect section controls, preview selection, highlighting and draft changes. Save and publish retain their existing meanings; editing does not autosave.

Paint IDs intentionally depend on authored selectors, properties and original values. A code change to those inputs can change an ID. When changing relevant source styles, inspect existing saved overrides and verify their intended targets before releasing; old keys do not automatically migrate to newly authored paints.

## Project artwork navigation

`components/layout/PageTransitions.tsx` handles artwork links marked `data-project-expand` separately from the standard route curtain. The selected image expands, the destination loads, and the image docks to `data-project-landing` before the overlay fades. The destination URL retains its search parameters, including collection context. Ordinary route links retain the curtain, whose paints use shared brand variables.

Keyboard activation, modified clicks and reduced-motion preferences use normal link navigation. The Studio preview bypasses public transitions. Escape, resize, motion-preference changes and component cleanup cancel active animation and release the scroll lock; a 12-second watchdog clears a stalled overlay and falls back to destination navigation when necessary. Successful animated project navigation focuses the case-study heading.

## Verification boundaries

The implementation was built successfully. The final grouped-paint sweep recorded 1,191 of 1,191 active paint changes restored across 17 routes and 166 route-section checks in `.impeccable/review/paint-coverage.json`. The supplementary `/pricing` sweep passed 58 of 58 paints across nine route-section checks in `.impeccable/review/paint-coverage-extra.json`. Combined coverage is 18 routes, 1,249 paint checks and 175 route-section checks. Actual editor change/reset and mobile checks passed with zero browser exceptions. Public binding-engine checks also passed for stable tokens across fresh route loads; those overrides were simulated in the browser, not published.

The final independent review returned **SHIP**, with no material blockers. Section-label polish remains nonblocking: some labels still expose internal class names or collapsed heading text, while preview picking provides access to the matching controls. No real website content was saved or published during verification.

- `scripts/test-color-coverage.cjs` is opt-in with `STUDIO_LIVE_AUTH_TEST=1`. It creates and deletes a disposable Supabase Auth account, launches an isolated local server on port 3010, exercises discovered paints across main pages, programmes, Works categories and a project, and checks real draft editing/reset/mobile behavior. Content POST requests are aborted, so it does not save or publish website content. Use only a Supabase project you administer.
- `scripts/test-project-flight.cjs` checks artwork transitions from Works and a category, mobile behavior, and immediate keyboard/reduced-motion navigation without the route curtain.
- `scripts/test-public-paint.cjs` exercises the binding engine on a public category route, verifies change/reset and a stable token across fresh loads, and simulates overrides in the browser. It does not write a published document or prove a production publish/reload round trip.
- Schema checks cover accepted safe prefixes and hex values. Keep this validation boundary when extending color roles.

These checks complement the existing Studio tests described in [Website Studio](WEBSITE-STUDIO.md). Do not run fixture scripts against the live website database or treat simulated browser overrides as a published release.
