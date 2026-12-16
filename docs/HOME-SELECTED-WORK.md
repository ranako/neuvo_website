# Homepage Selected work

The homepage section is rendered by `SelectedWorkShowcase` through `Works`' default section variant. Its implementation lives in `components/sections/SelectedWorkShowcase.tsx` and `selected-work-showcase.css`; its direction is recorded in `.impeccable/briefs/home-selected-work.md`.

This is a local extension of the established homepage identity. It retains the rounded section edge over the video, the incumbent `font-grotesk` role, paper surfaces, olive accent, and existing Studio brand controls. `DESIGN.md` documents the separate Works catalogue surface; its Inter Tight typography and category stack rules do not replace homepage conventions. No root design-system or product refresh is implied by this section.

## Projects and artwork

`HOME_WORK_CASES` in `lib/work-cases.ts` defines this order: Move On, MedonTime, Beanstalk, Vapor & Verse, RNKD. These are existing Works projects. Artwork, notes, programme labels and project-specific grounds come from the shared Works data modules. The original raster files in `public/images/work-import` were supplied in the user's `neuvo-worksds.zip`; this section adds no generated artwork. The main artwork uses contain sizing so the supplied composition remains visible; thumbnail previews use cover sizing.

Project links carry `?from=home`. The detail route returns to `/#works` and advances through the same selection. Previously bookmarked homepage project links retain their legacy sequence. All work links to `/work`.

## Brand and content overrides

The section uses `--studio-gallery` with the existing paper fallback, `--neuvo-text`, `--neuvo-olive`, `--neuvo-paper-raised`, `--studio-on-dark` and the existing focus/muted color roles. Preserve these semantic hooks when adjusting the layout.

Heading and All work content retain their existing `components/sections/Works.tsx` content IDs. Featured artwork and thumbnails share the Works exhibition image ID (`bc469839640d`) and project-slug `cmsInstance`, so an existing project image override reaches both surfaces. New project captions and links use `SiteText` and `SiteElement`; repeated links have project-slug instances. Project selection and layout remain code-defined. See [Website Studio](WEBSITE-STUDIO.md) for the editing and publishing workflow.

## Responsive and motion behavior

At widths of at least 900px, heights of at least 600px, and with motion allowed, a native sticky viewport presents one project at a time. One vertical wheel gesture advances one project; the first and last projects release scrolling to adjacent page sections. Thumbnail and previous/next buttons provide explicit navigation. Directional masks and slight internal image travel accompany the change; inactive project links are inert. Keyboard activation moves directly to the requested project.

Narrow screens, short viewports, reduced motion, and the unenhanced fallback render the projects as an ordinary vertical gallery. The thumbnail controls are hidden in that layout. Small phones retain a visible project title and a 44px project action; notes are omitted on narrow screens. Reduced motion disables transitions. Focus outlines and ordinary project links remain available in every layout.

## Verification

Review desktop forward/reverse wheel movement, direct thumbnail navigation, keyboard focus, and release at both section boundaries. Check tablet, phone, short viewport and reduced-motion layouts for readable captions and horizontal overflow. Open each project and confirm Back to home, the next-project sequence, legacy bookmarked URLs, and All work. Check Studio registration and existing heading, brand and shared-artwork overrides. Run the repository's type/build checks after implementation changes.

Review screenshots are stored under `.impeccable/review/home-work-*.png`. This note records implementation behavior from source; screenshots alone do not establish that every interaction above has passed.
