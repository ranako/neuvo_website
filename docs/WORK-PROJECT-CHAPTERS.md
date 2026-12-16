# Works project chapters

The project sections after the `/work` hero are rendered by `components/work/WorkExhibition.tsx` and `work-exhibition.css`. Direction is recorded in `.impeccable/briefs/work-project-sections.md`. This is a scoped extension of the existing site: the Works hero, its copy, model and interactions, the surrounding navigation and footer, project records and category archives retain their established roles.

## Inheritance and scope

The chapters inherit the Works Inter Tight family through `--font-hero-v2`, existing rounded artwork fields, pill navigation, visible focus and the site's Studio editing controls. Editorial foreground uses `--neuvo-text`; the gallery surface uses `--studio-gallery` with `--neuvo-paper` as fallback. Rules are derived from foreground with `color-mix`. Active navigation and project controls reverse those foreground and gallery roles. Project-specific artwork grounds remain in `WORK_SURFACES`; white captions sit over a dark image gradient.

The live Brand Studio palette is user-controlled. Do not restore historical olive constants when adjusting this section. `DESIGN.md` and `.impeccable/design.json` remain the incumbent system record and are deliberately unchanged by this local extension. Their descriptions of one featured field, grayscale exhibition artwork, cover sizing and stacked desktop previews reflect earlier Works treatments and are preexisting documentation drift. The local chapter behavior below supersedes those descriptions only for `WorkExhibition`; it does not redefine the category archive or the site-wide system. `PRODUCT.md` remains unchanged.

## Projects, artwork and editing

Each discipline previews the first two existing projects in `WORK_PROGRAMMES`, resolved through `WORK_CASES`:

| Discipline | Featured project slugs | Archive |
| --- | --- | --- |
| Branding | `move-on`, `vapor-verse` | `/work/category/branding` |
| UI/UX | `medontime`, `paytm` | `/work/category/ui-ux-design` |
| Web | `beanstalk`, `tarang` | `/work/category/web-design-development` |
| Apps | `medontime`, `paytm` | `/work/category/app-design-development` |
| Logos | `rnkd`, `move-on` | `/work/category/logo-design` |

“Explore more projects” retains the complete category route. Branding's third project remains available in its archive; previewing two projects does not change collection membership or totals. No project, client, outcome or metric was invented.

Shipping artwork comes from `public/images/work-import/`, imported from the user's `neuvo-worksds.zip`. This extension adds no new raster artwork. Images remain full color and use `object-fit: contain` so the supplied composition stays visible against its project ground. The supplied image resolution remains a source limitation.

Existing `SiteText` and `SiteElement` registration is retained. In particular, artwork uses CMS ID `bc469839640d` with the project slug as `cmsInstance`, preserving shared artwork overrides; project links use `4e3280c8db14`, project titles use `276466fe4ce6`, and category links use `9851745d09b0` with category instances. Reuse these registrations when refining the section. Content and brand editing remain part of the existing [Website Studio workflow](WEBSITE-STUDIO.md).

## Layout, navigation and motion

Horizontal chapters run only when width is at least 1024px, height is at least 720px, and `prefers-reduced-motion` is `no-preference`. The discipline index sits below the global navigation at 64px; each native sticky chapter stage sits at 128px. A scene is `calc(180svh - 128px)` tall and its stage is `calc(100svh - 128px)`. Cards occupy 92% of the clipped viewport, leaving the next artwork visible. Normal vertical page scrolling drives horizontal rail travel through ScrollTrigger with scrub `.35`; images travel from -1.5% to 1.5% at scale 1.035 with scrub `.5`. The chapter releases naturally into the next discipline and closing invitation, without wheel trapping.

Named project buttons select either preview and expose selection with `aria-pressed`. Focusing a project link reveals its card by moving the page to the corresponding chapter position. Targets retain a minimum 44px height and visible focus outlines. The discipline observer updates `aria-current="location"` as chapters enter the reading area.

All other screens use a simple vertical gallery: tablets, phones, short desktop viewports and reduced-motion preferences. Project buttons are hidden there because both projects remain in normal reading order. Artwork aspect ratio is 1.65, changing to 1.12 below 600px. Reduced motion bypasses GSAP entrances and horizontal movement and disables transitions. Motion-allowed vertical layouts retain the brief heading reveal.

Detail links carry `/work/<slug>?from=<category>`. The detail return resolves to `/work#<category>-<slug>`, restoring the exact originating preview even when a project belongs to more than one discipline. Category anchors remain `/work#<category>`. Bare project-slug anchors remain supported for existing links and use the project's first assigned discipline. Anchor positions are measured for both horizontal and vertical layouts and refreshed after fonts and size changes. Hash restoration coordinates with the existing scroll controller through `neuvo:scroll-to-target`.

The category archive journey remains unchanged: archive project links add `&collection=1`, details return to `/work/category/<category>#<slug>`, and next-project navigation retains the collection context. The chapter does not replace that complete archive flow.

The existing `ContactCursor` work variant remains mounted by `WorkGallery`. Its `.work-gallery--programmes` root, category section IDs, `.work-gallery__art` artwork hook, `data-project-expand` project links and `.cta` closing hook remain available for the existing cursor states. Ordinary links and focus styling continue to communicate actions independently of the cursor.

On cleanup, the chapter disconnects intersection and resize observers, removes the ScrollTrigger refresh listener, cancels the pending frame and reverts the GSAP media context. The guarded font-ready callback avoids acting after unmount. Media context reversion removes desktop animation state when the viewport or motion preference switches to the vertical layout.

## Validation record

The implementation pass reported a passing production build and `scripts/test-work-chapters.cjs`. Coverage included desktop forward and reverse travel, project controls, keyboard focus, discipline navigation, all detail and archive requests, origin backlinks, footer reachability, tablet, phone, short-screen and reduced-motion layouts, with no browser exceptions. This documentation pass read source and existing evidence; it did not rerun tests.

Review captures are `.impeccable/review/work-projects-before.png`, `work-projects-desktop.png`, `work-projects-mid.png`, `work-projects-last.png`, `work-projects-tablet.png`, `work-projects-mobile.png`, `work-projects-short.png` and `work-projects-reduced.png`. The detector reported 15 advisory findings and zero required findings. An independent finish reviewer inspected the refreshed captures and returned **SHIP** for the scoped Works project-section redesign, with no material scoped findings. Existing imported artwork resolution remains the recorded source limitation.
