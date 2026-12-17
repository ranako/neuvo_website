# Footer experience

## Dark revision, 17 December 2026

Requested change: match the immersive-g.com footer, which is dark, remove text and add hover animation. The reference footer could not be captured as an image; its headless WebGL scroll did not reach the footer in time. The layout values therefore come from the reference's own stylesheet, read in the browser. The flower model needed no shader change: its baked lighting and grade already read as pale blossoms on black.

| Area | Reference (from its CSS) | Neuvo now |
| --- | --- | --- |
| Ground and text | #030303, #E8E8E8 | Same |
| Inquiry | Serif email button, 3.06vw (24px from 785px down), centred at 46.75%, hover opacity .6 over .5s, click copies | Same, in a Times stack (the reference face is theirs); hover also draws an underline, and the footer cursor becomes a "Click to copy" disc |
| Address | 14px, 50% opacity, centred, 5.56vw from the bottom (100px at 768px and below) | Same position; studio, location and the Terms and Privacy links |
| Corners | Newsletter bottom left, socials bottom right, 40px in (32px at 1024px), 14px, hover opacity .6 | Same positions and size; hover rolls the label |
| Newsletter | Centred underline input, Ok, Close at top centre, "Invalid email format" | Same, but Close replaces the Newsletter label in the corner, because the site's navigation pill sits at top centre |

Removed: logo, footer navigation, closing headline, copyright line, arrow icons, the separate copy button, the ivory relief and the light veils. Kept: Terms and Privacy, because the footer is the only in-site link to them. `lib/footer.ts` keeps its exports, which SEO, `llms.txt` and the FAQ still use.

Footer cursor (added on request): on fine pointers with motion allowed, an 8px dot trails the pointer and a ring follows more loosely. The ring opens to 44px over links and buttons and becomes a dark 97px disc labelled "Click to copy", then "Copied", over the email. Press squeezes it to 82%; a click sends out a ripple (Web Animations API, 520ms). Only transform and opacity animate. The native cursor returns over the newsletter input, outside the footer, on touch screens and under reduced motion. Page cursors from other sections stay hidden inside the footer.

Email copy uses the rendered address, so a Studio edit is the address copied. If the clipboard is refused, the footer says so and opens a mail draft instead. Newsletter subscriptions remain unavailable and nothing is sent.

The sections below describe the earlier ivory version and its checks. Their structure notes are superseded where they mention the heading, navigation, relief or copy button.


## Floral scene

The owner supplied and authorized the two original files in `public/models/footer/`. The renderer loads them as the footer approaches the viewport. Draco decoding uses the local WebAssembly decoder and wrapper from Three.js under `public/draco/`. No environment variable is required.

The GLB contains a perspective camera, 15 baked flower meshes, one non-rendering proxy and 24 WebP textures. The shader reads the second UV set and selects the light and alpha channels stored in the material metadata. The Photoshop LUT is applied to the flowers alone. A uniform index header accounts for rounding of the original 10-bit grid positions. The files on disk remain unchanged.

The model has no embedded animation clips. Wind, pointer displacement, easing and the camera crop are reconstructions. Portrait framing rotates the camera clockwise relative to the image. Since the dark revision, a plain #030303 ground is shown during loading and on failure; the ivory relief image is no longer mounted. Reduced motion renders a still pose. Offscreen rendering pauses.

Run `node scripts/test-footer-model.cjs` with Playwright installed or supply `STUDIO_PLAYWRIGHT_MODULE` and `STUDIO_BROWSER_EXECUTABLE`. Set `FOOTER_BASE` to a running Neuvo URL to include the homepage integration checks. Local screenshots go to `.studio/flowers/`.

Scope: shared public footer only. Homepage hero, galleries, fonts, routing transitions and project-detail footer exclusion stay unchanged. Checkpoint: `checkpoint/footer-before-20261217`.

## Observed reference, 17 December 2026

Inspected https://immersive-g.com/ in a browser, through the closing project sequence and into the footer. Its closing scene is a viewport-sized dark floral composition. The central inquiry email offers copy-to-clipboard feedback; studio/address is centered low; Newsletter is bottom left and social text links bottom right. Newsletter replaces the central email with a single underline input, Ok control and Close control. Empty submission reports "Invalid email format". No subscription was sent to the reference. Successful subscription/provider behavior remains unverified. Resizing its live canvas initially produced stale dimensions; a fresh tablet load verified the full floral composition, centered email, low address, perimeter links and inline newsletter. One social link required coordinate targeting because the reference's canvas covered its accessibility target.

| Area | Immersive Garden | Neuvo adaptation |
| --- | --- | --- |
| Layout | Full-screen scene; centered inquiry; perimeter controls | Original floral model over ivory, existing closing statement and email centered; compact real navigation above |
| Typography | Serif inquiry, small sans controls | Existing Neuvo grotesk; no font download |
| Colors | Black flowers, white text | Existing warm ivory, charcoal, champagne tokens |
| Animation | Scene reveal, displaced flora, staggered supporting text | Reversible scroll-linked scene/title movement and masked line entrance; pointer displacement and wind |
| Hover | Inquiry copy hint, quiet social feedback | Mailto plus separate copy button; underlines, moving arrows, precise local cursor |
| Navigation | Global menu and external social links | Existing supported routes, legal and social destinations; omit unbuilt Blog route |
| Newsletter | Central inline replacement; validation and Close | Same in-place flow with validation, keyboard/Escape/focus restoration; explicitly unavailable as requested, no fake loading or success |
| Responsive | Central contact and perimeter controls retained on phone | Reflow navigation and legal controls; minimum 44px targets; taller content scrolls normally |

The relief remains the fallback. Existing CMS identifiers, links and newsletter behavior are preserved.

## Functional boundaries

Newsletter subscriptions are **not connected**. The user explicitly chose an honest unavailable state. No email is stored, submitted or added to a mailing list. The form validates locally and explains availability, with a real contact link. Copy uses the edited, rendered mailto destination; failure offers manual copying. No external account URLs are invented.

## Review

| Before | After | Why |
| --- | --- | --- |
| Small text over a night illustration | Large closing statement and inquiry over ivory relief | Match the reference's contact-first hierarchy in Neuvo's established palette |
| Many inherited footer selectors | A scoped garden footer class | Avoid changes to galleries, header and page transitions |
| No newsletter surface | In-place accessible form with honest unavailable state | Reproduce the observable interaction without inventing a provider |
| Entrance only once | Reversible scroll-linked translation with a visible static fallback | Support entering and leaving naturally and reduced motion |

## Implementation and refinements

- Retain the existing CSS footer uncovering system, measured by ResizeObserver. Add reversible GSAP scene depth and content translation; masked headline lines own their triggers and clean them up when Newsletter replaces them or a route changes.
- Use the already supplied, lossless bird/blossom relief. Pointer lighting and shallow image parallax are event driven; no new render loop, WebGL canvas, dependency, remote font or copied reference asset is added.
- Keep the original CMS keys for existing headline, email, logo, navigation and legal content. Register new image/text fields through the current Studio components. Paint uses editable paper, text, readable secondary and border roles; independent footer paint can also be selected using Studio's existing section-color picker.
- Keep links as native Next links and anchors. The email opens a mail draft; the adjacent utility button copies the actual edited mailto destination and reports clipboard failure honestly.
- Newsletter is inline, with email validation, Enter submission, Escape/Close and focus restoration. No modal focus trap, fake delay, fake loading, fake success, API endpoint or stored subscriber is introduced.
- First iteration exposed mobile logo/nav overlap, missing form focus and newsletter height changes at narrow and landscape widths. Fixes: phone logo clearance, focus on input mount, and sufficient reserved space in both form states. A later pass moved line-animation ownership into the mounted text node so reverse scrolling still works after closing Newsletter.

## Files

Modified: `components/layout/Footer.tsx`, `DESIGN.md`.

Created: `components/layout/footer-garden.css`, `scripts/test-footer-garden.cjs`, this document.

Retained: old footer/night-scene assets and implementation sources. They are not mounted by the new shared footer. No homepage/project section, WebsiteShell project exclusion, database document, deployment setting or dependency is changed.

## Verification

The following checks predate the 3D integration. Baseline screenshots and browser recordings were captured at 390, 820, 1440 and 1920px before editing. Local evidence is in ignored `.studio/footer/` so recordings and private fixtures do not enter the product bundle.

- Production `npm run build` succeeds. An initial transient `next/font` Google response caused a loader failure; retry succeeded without changing a font or dependency. All 42 generated WOFF2 files match the pre-change font bytes.
- Browser coverage includes 320x740, 390x844, 820x1180, 1440x1000, 1920x1080 and 844x390 landscape. Normal scroll, reverse scroll, form open/close, validation, honest unavailable feedback, email copying, clipboard denial recovery, hover/press cursor feedback and focus are exercised.
- Normal navigation actually clicks through Home, Our Story, Work, Pricing, Contact, Terms and Privacy. Each supported internal footer destination responds 200. The unbuilt Blog destination is omitted from this footer only. Real social URLs retain external/new-tab safety attributes.
- The footer interaction run reports zero browser exceptions, console errors or failed network requests. Automated axe WCAG A/AA checks report zero violations in both closing and newsletter states. These are scoped automated checks, not an accessibility certification.
- Reduced-motion checks cover Our Story, Why Us, Work, Contact, Branding, Privacy and Terms. They use ordinary flow with no footer parallax and no overflow. Project-detail exclusion is checked on `/work/move-on?from=branding`.
- Newsletter and closing states have identical measured footer heights at all six viewport sizes. No layout shift is accepted between them. The 390px footer is 844px tall; short screens scroll naturally instead of hiding controls.

## Known limits and integrations

The original site’s custom shaders and timing code were unavailable. Visual comparisons are qualitative.

Newsletter subscription remains unavailable until a real provider is selected and integrated. Therefore loading, server error and actual subscription success states are deliberately absent. No external newsletter request is made. The reference's real subscription success was not tested. No physical Android/iOS device was available; testing uses Chromium browser viewports and reduced-motion emulation.

This implementation is local; it has not been pushed or deployed as part of the footer task.
