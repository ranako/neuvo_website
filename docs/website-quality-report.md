# Neuvo Haus website quality report

## Release status

The changes are committed locally on `master` and verified in a production build. The live Vercel deployment was used as the baseline. The rollback checkpoint is `checkpoint/website-quality-de0ab3c`.

## Changes

| Area | What changed | Files |
| --- | --- | --- |
| Production security | Upgraded Next.js to 15.5.31, updated affected dependencies, removed the unused GLTF conversion CLI, and configured the referrer policy. The production audit went from 11 findings to zero. | `package.json`, `package-lock.json`, `next.config.ts` |
| Portfolio return links | Projects return to Selected Work, the featured Work card, or the category collection that contains the project. Projects outside every visible collection return to Work. | `app/work/[slug]/page.tsx`, `components/work/WorkCaseStudy.tsx`, `components/work/WorkExhibition.tsx` |
| Deep links | Reloads retain section and project fragments. Animated navigation respects each section’s scroll margin. Reloads without a fragment retain their original return-to-top behavior. | `app/layout.tsx`, `components/providers/SmoothScroll.tsx`, `components/layout/PageTransitions.tsx`, `components/work/WorkCategory.tsx` |
| Calendar | The existing fallback link now has an underline. The Cal.com event returned HTTP 200, and the loaded embed matched the live section dimensions at all four widths. | `app/contact/contact.css` |
| Accessibility | Added header and Studio landmarks, corrected the Branding heading hierarchy, and made the showreel sound button’s accessible name use its visible text. | `components/layout/FooterAwareHeader.tsx`, `components/studio/WebsiteShell.tsx`, `components/services/BrandingPage.tsx`, `components/sections/Showreel.tsx` |
| Search | Project pages now use their project summaries in metadata. The old production Vercel hostname redirects to the apex domain with the path and query intact. All 33 sitemap pages returned their expected canonical, Open Graph URL and JSON-LD. | `app/work/[slug]/page.tsx`, `next.config.ts` |
| Asset delivery | The hero uses a lossless WebP texture with immutable caching. Both PNGs remain in the repository. Its decoded pixels match in Chrome and Firefox, and its 3D output matched pixel for pixel at a fixed animation frame at all four widths. | `public/hero-scene/index.html`, `public/hero-scene/ivory-bird-relief.lossless.0da7626b6719.webp`, `next.config.ts` |

## Performance

The hero texture decreased from **2,570,419 to 1,763,938 bytes** while retaining all 1,672 × 941 pixels and the same sRGB values. A cold browser request on the same local production server transferred **2,570,744 bytes** for the PNG and **1,764,271 bytes** for WebP, including response overhead.

The following are desktop Chrome lab medians from three cold and three warm visits per width. The baseline was collected from Vercel and the candidate from a local production build. Hosting, caching and network latency differ between them. Use the same-server asset comparison above to isolate the improvement attributable to the WebP.

| Viewport | Cold transfer, MB | Cold JS transfer, KB | Warm transfer, KB | LCP, ms | CLS | Long animation frames |
| --- | --- | --- | --- | --- | --- | --- |
| 390 px | 3.654 → 2.757 | 680 → 675 | 56.3 → 60.8 | 776 → 340 | .0120 → .0124 | 4 → 5 |
| 820 px | 3.653 → 2.757 | 680 → 675 | 56.3 → 60.8 | 816 → 344 | 0 → .0009 | 4 → 5 |
| 1440 px | 3.773 → 2.878 | 680 → 675 | 56.6 → 60.8 | 1064 → 328 | 0 → .0004 | 6 → 6 |
| 1920 px | 3.773 → 2.878 | 680 → 675 | 56.6 → 60.8 | 852 → 348 | 0 → .0005 | 6 → 6 |

Cold script execution medians were 1718 → 2008, 1747 → 1713, 1573 → 2085, and 1710 → 2296 ms. Cold JS heap medians were 29.9 → 25.8, 20.4 → 25.9, 21.3 → 25.3, and 25.9 → 15.1 MB. These results varied by width and run. Field INP, dedicated GPU timings and physical Android performance were unavailable. Both textures transferred zero bytes on warm visits.

## Verification

- Captured 196 before and 196 after screenshots, plus four before and four after motion recordings. The automated comparison found 138 pixel-identical pairs. Inspected the largest remaining differences and repeated the checks after the relevant images, 3D scene, and calendar loaded. The two initial geometry differences came from the Cal.com embed resizing while loading. Its settled geometry matched at every width.
- Checked the animated project opening, navigation and project-card hover at all four widths. The image still expands, covers the screen, and settles into the project hero. Direct and reloaded links to Home, Contact, Work and category sections passed desktop and mobile-width checks.
- Checked 88 unique HTTP destinations. The existing X search URL returned 403. Replacing it requires the official account URL.
- Verified contact form validation, mobile steps, error feedback, retry and success with simulated responses. This pass did not send a new enquiry.
- Axe found no violations in the tested homepage, open navigation, Branding, Contact and signed-out Studio views. Third-party iframe content was outside that scan.
- Verified the production build and TypeScript checks after each change group. Existing build warnings remain. The complete npm audit still reports nine development-tool findings. A local report-only Content Security Policy identified existing inline script and style requirements. The policy was not enforced.

**Verification score: 8.5/10.** The score reflects the verified release candidate. The production rollout, physical-device coverage and field performance remain outstanding. Analytics was kept off.
