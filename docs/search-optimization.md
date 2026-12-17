# Neuvo Haus search optimization report

Date: 17 December 2026. Canonical website: https://neuvo-website-three.vercel.app/.

## Scope and evidence

This is a technical search update, not a redesign. No existing CSS, fonts, dimensions, spacing, animation timelines, shaders, model geometry, image appearance, navigation styling or visible copy were changed. Two missing legal pages and the missing-page message were restored using content explicitly supplied through the owner's previous website. Their new, scoped stylesheet does not target any existing page.

Architecture: Next.js 15.5 App Router, React 18, server-rendered pages with interactive client components. The root layout reads the published Supabase Studio document with request-level React caching and remains dynamic. Supabase Authentication, authorized admin emails, APIs, environment secrets, saved drafts and existing publish history were not modified by this task. Native links, Next Image, self-hosted Next Font and existing reduced-motion behavior were retained.

The initial inventory covered 30 public routes: six studio pages, six services, five project categories, eight imported projects and five legacy projects. It also checked `/about`, admin, crawl endpoints and invalid routes. The baseline contains 36 desktop/mobile observations plus screenshots. After restoration, the sitemap contains 32 canonical pages. Local evidence is saved under `.impeccable/review/seo/`; these working reports and images are not public website assets.

## Initial audit and priorities

| Priority | Observation | Action |
| --- | --- | --- |
| Critical | `metadataBase` and inherited Open Graph URLs pointed to `https://neuvo.com`, while the supplied live site uses a different domain. | Use one configurable, validated HTTPS production origin, defaulting to the actual live site. |
| High | No canonical tags on public pages; navigation query variants can duplicate project URLs. | Explicit canonical for every page and clean project canonicals independent of `from`, `collection` or tracking parameters. |
| High | No robots file, XML sitemap, structured data or AI discovery text. | Implement these from existing routes and factual site information. |
| High | Root and multiple pages used generic descriptions. Child pages inherited unrelated home sharing details; legacy projects repeated metadata. | Unique service-, collection- and project-specific metadata and social cards. |
| High | Declared social image, favicon, Apple icon and manifest did not exist. | Generate metadata-only PNG derivatives of the unchanged existing logo and supply a real manifest. |
| High | Footer Privacy, Terms and Blog destinations returned 404. | Restore Privacy and Terms; import the old 404 wording. The old website has no Blog route or articles, so Blog remains a genuine 404 pending content. |
| Medium | Project link labels overrode their visible captions. Testimonial labels said `1` while visible numbers said `01`. | Let project links derive their accessible names from their content; match numbered control labels to visible numbers. |
| Medium | Preview pages and standalone scene HTML had no HTTP indexing exclusions. | Add noindex headers to Studio preview queries, admin/API paths and the decorative scene document, preserving authentication. |
| Medium | Heavy scene textures had no explicit repeat-visit cache policy. | Add a one-hour cache with stale revalidation to the existing textures and model assets. Do not cache the scene HTML this way. |
| Medium | Lighthouse found four small-text contrast issues in testimonials. | Reported, not changed: the brief forbids color or appearance changes. |
| Low | Search Console, Bing verification and GA4 were not configured. | Prepare optional, owner-supplied verification settings and a disabled-by-default GA4 integration. |

All existing public pages already had exactly one main H1. Images already had alt attributes and internal links had accessible names. These were preserved, not rewritten for keywords. Existing service descriptions and FAQ answers were already factual and useful; no extra FAQ blocks or hidden keyword text were added.

## SEO implementation

- Shared search configuration in `lib/seo-config.ts` and server-only metadata helper in `lib/seo.ts`.
- Full brand naming follows the published Studio brand name instead of collapsing `Neuvo Haus` to `Neuvo`.
- Unique titles and descriptions across all 32 canonical pages, including individually named legacy project variants.
- Each public page declares a canonical URL, matching Open Graph URL, social title and description. Project navigation parameters preserve their behavior while canonicalizing to the project path.
- Default share image is a 1200 × 630 PNG derived from the existing logo. Project links use their existing project artwork for sharing. No rendered website image was replaced.
- Real icon, Apple icon and manifest URLs. The manifest uses the published brand name and browser display mode.
- `/about` retains its existing permanent redirect. Old legal URL spellings permanently redirect to the restored pages. Unknown services, collections and projects return actual HTTP 404 responses.
- Sitemap includes public canonical pages only; no admin, API, preview query, redirect or missing Blog entries. `lastModified` is deliberately omitted because there is no dependable per-page publication date, rather than fabricating freshness.

## Keyword-to-page map and research

The qualitative search review found commercial service pages and established studios competing for the broad branding, UI/UX and creative development searches. No paid keyword dataset, Search Console history, search volumes or numeric keyword-difficulty scores were available. The mapping reflects actual services and intent, not invented ranking estimates.

| Destination | Primary topic / intent | Supporting terms |
| --- | --- | --- |
| `/` | Independent creative studio in India; studio discovery | Branding, digital design, Neuvo Haus |
| `/services/branding` | Brand strategy and identity design; hire a studio | Positioning, visual identity, verbal identity, brand guidelines |
| `/services/ui-ux-design` | UI/UX and digital product design services | User research, wireframes, prototypes, design systems |
| `/services/web-design-development` | Website design and development services | Responsive websites, custom development, launch support |
| `/services/app-design-development` | App design and development services | Product planning, mobile interfaces, user journeys |
| `/services/logo-design` | Logo design services | Symbols, wordmarks, logo variations and guidance |
| `/services/graphic-motion-design` | Graphic and motion design services | Visual communication, campaign graphics, moving stories |
| `/work` | Design portfolio; assess examples | Branding and digital projects |
| `/work/category/*` | Discipline-specific project examples | Service name + projects / portfolio; distinct from hiring intent |
| `/work/*` | Named project presentation | Project title, overview, visual study; no inferred endorsement |
| `/our-story`, `/why-us` | Team and delivery approach | Strategy, design, technology, collaboration |
| `/pricing`, `/contact` | Cost and inquiry intent | Service scope, project options, studio contact |
| `/privacy`, `/terms` | Existing policy and contractual information | No commercial keyword targeting |

Reference examples reviewed: [Studio ABD branding](https://www.studioabd.in/work-listing-page/branding-design-studio), [Onething](https://www.onething.design/), [Marvelloux](https://www.marvelloux.design/), [eAssets Studio](https://www.eassetstudio.in/). No competitor copy, claims or artwork was imported.

## AEO and GEO implementation

Server-rendered JSON-LD explains the organization, website and each page's subject without changing its visual content. The entity graph uses stable canonical IDs and the brand name from Studio. Organization contact and social links come from the existing public footer. No physical address, review, rating, award, certification, employee count, founding date or experience claim was invented.

Service pages describe actual services and identify their provider. Category collections list their real project URLs. Project pages use `CreativeWork` for the existing presentation without asserting client endorsements or relationships. Breadcrumb data supplies existing hierarchy without adding a visible breadcrumb bar. About and contact pages use their appropriate page types.

Existing question-and-answer content was preserved. FAQ rich-result eligibility is not claimed, and there is no review/rating or Article markup for nonexistent editorial content. Clear service descriptions, accessible HTML and consistent entity information support extraction; AI citations and rankings cannot be guaranteed.

## AIO and crawler controls

`robots.txt` permits public search access and repeats admin/API/preview exclusions in the explicit Googlebot, Bingbot, OAI-SearchBot and PerplexityBot groups. The repeated exclusions matter because specific agent groups do not inherit wildcard rules. The previously unrestricted training policy remains unchanged: GPTBot and Google-Extended have no newly added restriction and fall under the existing public crawl permission. Search retrieval and training are different policies; the owner can make a separate future decision about training.

The new `llms.txt` is a concise, maintainable service/page directory using the published brand and current service definitions. It is an optional discovery aid, not a Google ranking mechanism or citation guarantee. Private drafts, admin content and secrets are never used to generate it. Important page text and headings remain available with JavaScript disabled; WebGL stays decorative and unchanged.

## SXO, accessibility and performance

All existing buttons, forms, contact destinations, native project links, expand transitions, cursors and navigation retain their behavior. No contact form was submitted during testing. Existing Next Image dimensions, reserved artwork areas, loading choices, images and font definitions were left intact. Metadata/JSON-LD runs on the server; no search library or runtime dependency was added.

The measured accessible-label mismatch was corrected. Four testimonial caption/index labels still fail 4.5:1 small-text contrast (approximately 4.05:1 on the muted background). Fixing this would visibly change approved colors, so it remains a documented limitation.

Safe performance work is confined to repeat-visit caching of the existing textures and models, leaving scene HTML and private responses outside that cache policy. No visual-quality, shader, geometry, animation-speed or loading-screen compromise was made for a score.

Lighthouse 13.9, local mobile emulation, simulated throttling and software WebGL rendering:

| Audit | Before | After |
| --- | ---: | ---: |
| Performance | 59 | 59 |
| Accessibility | 96 | 96 |
| Best practices | 100 | 100 |
| SEO checklist | 100 | 100 |
| LCP | 1.6 s | 1.6 s |
| CLS | 0.02 | 0.02 |
| Total blocking time | 97,270 ms | 98,810 ms |

These are single synthetic runs, not production field measurements. Continuous animation and software 3D rendering make blocking-time results especially unstable; the results do not establish a measurable first-visit speed improvement. The cache change targets repeat visits. A Lighthouse SEO score of 100 does not validate canonical strategy, entity accuracy, indexing, rankings or AI visibility. No claim is made that INP or production Core Web Vitals targets have been achieved. Real-user INP and 28-day field performance require monitoring after deployment.

## Restored content provenance

The owner explicitly requested content from [the previous website](https://neuvo.ranax.co/). Privacy contains its original 13 sections and Terms its original 20 sections, both retaining the effective date of January 1, 2026. The 404 copy is `Page Dissolved`, its two explanatory sentences and `Back to Home`. No new legal clauses or promises were authored. The policies' original `hey.neuvo@gmail.com` contact is retained; the public studio footer still uses `neuvohaus@gmail.com` as before. The owner should confirm whether both addresses remain current.

The previous application route list contains `/`, `/aboutus`, `/whyus`, `/projects`, `/events`, `/contactus`, `/pricing`, `/privacypolicy`, `/termsandconditions`, admin routes and a wildcard error page. It has no Blog route. `/blog` displays its error content with HTTP 200 on that old SPA. This implementation keeps the new site's Blog response an actual 404; no articles or soft-404 landing page were invented.

## Monitoring and manual actions

1. In Google Search Console, add the canonical website property, complete DNS or URL-prefix verification and submit `/sitemap.xml`. `GOOGLE_SITE_VERIFICATION` can supply an existing HTML verification token. Inspect the homepage and all six service URLs after deployment.
2. In Bing Webmaster Tools, verify the same preferred origin, set `BING_SITE_VERIFICATION` if using HTML verification, and submit the sitemap.
3. GA4 emits no scripts or requests by default. Supply a genuine `GA4_MEASUREMENT_ID` and explicitly set `ENABLE_GA4=true` only after configuring the site's desired consent behavior. Verify page views and navigation measurement in GA4 DebugView. No analytics account, ID or verification token was invented or enabled.
4. If a custom primary domain replaces the supplied Vercel domain, set `NEXT_PUBLIC_SITE_URL` once, rebuild, redirect secondary domains in the hosting accounts and resubmit the sitemap. Redirecting `neuvo.ranax.co` itself requires control of that separate deployment; redirects added here apply to this deployment only.
5. Supply actual Blog content or a genuine existing Blog destination. It remains the one missing footer destination.
6. Confirm both policy/contact email addresses and the retained policy date; approve any future changes to public legal copy separately.
7. Monitor field Core Web Vitals, indexing/canonical selection, organic query impressions, inquiry conversion and actual AI referral traffic. More content should be grounded in verified process and real case studies; no unnecessary pages were added.

## Files and validation

### Created

- `lib/seo-config.ts`, `lib/seo.ts`: shared canonical origin, intent mapping and metadata.
- `components/seo/StructuredData.tsx`, `ServiceStructuredData.tsx`, `OptionalAnalytics.tsx`: factual JSON-LD and opt-in analytics configuration.
- `app/robots.ts`, `app/sitemap.ts`, `app/llms.txt/route.ts`, `app/manifest.ts`: discovery and application metadata endpoints.
- `app/privacy/page.tsx`, `app/terms/page.tsx`, `app/not-found.tsx`, `app/legal.css`, `components/legal/LegalDocument.tsx`, `lib/legal-content.json`: owner-authorized restored content, scoped styling and real error responses.
- `public/images/search/neuvo-social.png`, `public/icons/neuvo-icon.png`, `public/icons/neuvo-apple.png`: metadata-only derivatives of the existing logo.
- `scripts/test-search-optimization.cjs`, `scripts/test-search-discovery.cjs`: reproducible visual, metadata, crawl, status, schema and link checks.
- `docs/search-optimization.md`: this audit, implementation record, evidence and handover.

### Modified


- `.env.example`
- `app/contact/page.tsx`
- `app/layout.tsx`
- `app/our-story/page.tsx`
- `app/page.tsx`
- `app/pricing/page.tsx`
- `app/services/[service]/page.tsx`
- `app/services/branding/page.tsx`
- `app/why-us/page.tsx`
- `app/work/[slug]/page.tsx`
- `app/work/category/[category]/page.tsx`
- `app/work/page.tsx`
- `components/sections/ClientReviews.tsx`
- `components/sections/SelectedWorkShowcase.tsx`
- `components/work/WorkCategory.tsx`
- `components/work/WorkExhibition.tsx`
- `next.config.ts`

### Validation results

- Production build passed, including Next.js type checking and configured lint checks. Pre-existing lint warnings remain; no unrelated warning cleanup was performed.
- All 30 original public routes were browser-tested. The 36 desktop/mobile comparisons preserve main text, section/headline geometry, computed type and colors. The changing third-party calendar was compared in its settled state; its transient loading message and DOM whitespace are normalized. A separate comparison against the still-live previous release confirmed the same settled calendar dimensions.
- All 32 current public pages passed JavaScript-disabled Googlebot checks: HTTP 200, one H1, unique title/description, canonical, indexability and parseable linked JSON-LD. The tests check schema types, stable IDs, breadcrumb positions, provider references and the absence of invented reviews, awards and addresses. This is not a claim of external Google Rich Results Test certification.
- Requests using OAI-SearchBot, PerplexityBot and Bingbot user agents returned service HTML containing headings and structured data. This verifies HTTP accessibility, not actual search indexing.
- Sitemap, robots, llms, manifest, share image and icons returned 200. Legal aliases and `/about` returned 308 to the correct page. Missing routes, including Blog, returned 404 with the imported wording. Admin, API, preview queries and standalone scene HTML carried noindex headers.
- Project `from`/`collection` variants resolve to clean canonicals. No private or query variants are included in the sitemap.
- Navbar hover, current state, native link semantics, focus and close behavior passed. A normal-motion homepage project click still used the project transition and arrived without the general curtain or a footer. Contact input and restored legal email links worked. No inquiry, booking or email was submitted.
- No first-party GA4 script is emitted by the new integration in the default configuration. Admin sign-in still loads and its private API access policy remains unchanged.
- Imported Privacy and Terms text matched the old website exactly after whitespace normalization: 13 and 20 sections respectively.
- Existing CSS, animation libraries, reduced-motion hooks, scene files, model files and existing image assets have no source changes. New legal CSS is exclusively scoped to restored/error pages.
- The final runtime browser checks recorded no client exceptions. One intermittent hydration warning found during the first stress run prompted removal of an unnecessary asynchronous component boundary in the document head; subsequent complete checks passed.

### Standards and source references

- [Google: canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google: generative AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [OpenAI: crawler purposes and independent robots controls](https://developers.openai.com/api/docs/bots)
- [Perplexity: crawler documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)
- [Google: crawler categories and controls](https://developers.google.com/crawling/docs/crawlers-fetchers/overview-google-crawlers)
- [Schema.org Organization](https://schema.org/Organization), [Service](https://schema.org/Service)
- [Next.js metadata route conventions](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots)
