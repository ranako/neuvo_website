---
name: Neuvo Haus
description: Established warm ivory and paper identity, documented through the Works exhibition and collections.
colors:
  warm-ivory: "#F3EFE6"
  porcelain: "#FAF8F3"
  soft-sand: "#E9E1D3"
  soft-charcoal: "#292822"
  warm-grey: "#777166"
  champagne-bronze: "#B49A72"
  muted-stone: "#DED5C6"
  dusty-beige: "#D8CBB8"
typography:
  exhibition-heading:
    fontFamily: "Inter Tight, sans-serif"
    fontSize: "clamp(34px,3.8vw,56px)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  collection-heading:
    fontFamily: "Inter Tight, sans-serif"
    fontSize: "clamp(48px,6vw,88px)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  exhibition-summary:
    fontFamily: "Inter Tight, sans-serif"
    fontSize: "14px"
    lineHeight: 1.6
  discipline-label:
    fontFamily: "Inter Tight, sans-serif"
    fontSize: "13px"
rounded:
  artwork: "12px"
  pill: "999px"
spacing:
  works-gutter: "5.5vw"
  works-mobile-gutter: "24px"
components:
  collection-link:
    textColor: "{colors.soft-charcoal}"
    padding: "12px 0"
  collection-link-hover:
    textColor: "{colors.soft-charcoal}"
  discipline-current:
    backgroundColor: "{colors.dusty-beige}"
    textColor: "{colors.soft-charcoal}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
  artwork-plate:
    rounded: "{rounded.artwork}"
---

# Design System: Neuvo Haus

## Overview

**Creative North Star: "The warm ivory project catalogue"**

This name describes the revised Works direction: a continuous warm ivory gallery with one featured project per discipline, native sticky headings and full-width image fields. Complete category collections use a warm ivory introduction followed by a stable project index on paper. The established typography, warm ivory and paper palette carry the studio identity.

This is a source-based record of the existing brand and completed Works surface, not a site-wide audit or a new visual world. The original `/work` hero, its copy, model and interactions remain unchanged; page strategy lives in `.impeccable/briefs/work.md`.

**Key Characteristics:**

- One featured artwork field per discipline with visible project captions.
- Paper and warm ivory surfaces with flat tonal separation.
- Stable desktop index rows and a single-column phone layout.
- Scroll motion with reduced-motion alternatives and visible keyboard focus.

## Colors

The approved warm editorial palette lives in `lib/studio/brand-palette.json`; `app/brand-palette.css` defines the matching runtime roles. Legacy role names containing `olive`, `red` or `crimson` are compatibility identifiers, not literal colors.

- Warm Ivory #F3EFE6: page ground.
- Porcelain #FAF8F3: raised surfaces, navigation and gallery ground.
- Soft Sand #E9E1D3: alternate surfaces and testimonials.
- Soft Charcoal #292822: primary type, strong controls and footer ground.
- Warm Grey #777166: source for secondary copy. Small text uses a darker palette-derived mix for contrast on ivory/sand.
- Champagne Bronze #B49A72: restrained decorative accents and fine details.
- Muted Stone #DED5C6: dividers and the warm chrome material base.
- Dusty Beige #D8CBB8: selected/hover surfaces and light secondary footer copy.

`--studio-nav`, `--studio-nav-text`, `--studio-gallery`, `--studio-gallery-text` and `--studio-footer` are independent editable roles. The footer keeps ivory text; small over-art captions keep ivory on their existing neutral charcoal scrim. Project images, client-specific surface values and photos are not recolored or filtered.

## Typography

**Works font:** Inter Tight (`--font-hero-v2`), falling back to sans-serif, inherited from `.work-gallery`. Global Archivo (`--font-grotesk`) and Kodchasan (`--font-display`) remain separate incumbent roles; they do not replace the Works family.

### Hierarchy

- **Exhibition heading:** `exhibition-heading`; phone size is 36px.
- **Collection heading:** `collection-heading`, maximum measure 20ch; phone size is `clamp(40px,10vw,64px)`.
- **Project title:** exhibition captions use weight 500, `clamp(30px,3.2vw,48px)`, tracking `-.035em`; category titles use `clamp(28px,3vw,44px)` with line-height 1.1. Both become 28px on phones.
- **Body:** exhibition summaries use `exhibition-summary`, maximum measure 48ch. Category project notes use 14px/1.6, maximum 28ch; phone notes use 13px with no maximum measure.
- **Label:** exhibition discipline links use `discipline-label`; category links use 14px. Both become 12px on phones.

## Layout

Works uses fluid 5.5vw horizontal gutters, changing to 24px for content below 768px. The exhibition navigation is sticky, 78px minimum height on desktop; below 1024px it sits at top 66px, and below 768px its minimum height becomes 60px.

Each exhibition discipline shows its first mapped project in a full-width field with aspect ratio 1.8. Native sticky headings sit below the category bar at top 78px on desktop and 144px below 1024px; below 768px they return to normal flow and artwork aspect ratio becomes 1.5. There are no pinned or tilted scene compositions.

Category archives show every project assigned in `lib/work-programmes.ts` as vertically ordered rows. A row uses `1fr 2.4fr` columns with a 5vw gap: description left, artwork right. Captions are sticky at top 120px, changing to 160px below 1024px. Rows have 56px bottom padding and margin, with a hairline separator. Category artwork uses aspect ratio 1.64. Below 768px, each row stacks its image above its caption with a 20px gap, aspect ratio 1.5 and 32px row spacing; captions return to normal flow.

## Elevation & Depth

The documented exhibition and category surfaces use no box shadows. Depth comes from framed image fields, an expanding image aperture and restrained image travel within a stable layout. This does not redefine shadows on other existing site components.

When motion is allowed, exhibition artwork opens from `inset(5% 4% 5% 4% round 12px)` to `inset(0% 0% 0% 0% round 12px)` with scrub .7. Images travel from -2% to 2% at scale 1.04 with scrub .7 in the exhibition and .6 in archives. Heading entrances use .8 seconds; archive rows enter over .7 seconds. These effects are not tied to a desktop width. Reduced-motion preferences bypass the GSAP effects and disable surface transitions; category image insets return to zero.

## Shapes

Artwork fields clip to 12px corners and use `object-fit: cover` without internal padding. The warm ivory exhibition shell has 28px top corners, reducing to 20px on phones. Discipline navigation retains 999px pills; collection actions are underlined text links. Hairline separators organize navigation, project captions, archive rows and category metadata.

## Components

- **Discipline navigation:** existing round links retain their size and spacing. Current and hover surfaces use Dusty Beige with Charcoal text; the gallery ground is Porcelain. Native link semantics and keyboard focus remain intact.
- **Collection link:** existing underlined text and northeast arrow use Charcoal. Arrow travel, press effects and responsive typography are unchanged.
- **Artwork field:** a linked cover image with a caption and project action. Exhibition images use `grayscale(1) sepia(.18)` and return to original color over 350ms on fine-pointer hover or keyboard focus. Phone artwork is always in original color. Category artwork stays in original color; its caption arrow translates `(3px,-3px)` on fine-pointer hover.
- **Collection return:** a 44px minimum-height text link with a left arrow. Category pages link back to `/work#<category>`; details opened from archives carry `from=<category>&collection=1` so back/next navigation retains the source collection.
- **Closing invitation:** a paper field with oversized dark text and an underlined contact link.

Exhibition and category links retain their existing focus outline geometry, now in Charcoal on pale surfaces. Do not rely on the custom cursor to communicate clickability.

Shipping raster provenance: `public/images/work-import/p-1.jpg` through `p-8.jpg` were imported from the user's `neuvo-worksds.zip`. Existing project identities and assignments are data, not placeholder content. No catalog seed, generated comp or fabricated project claims underpin this surface.

Source record: `app/globals.css`, `app/layout.tsx`, `components/work/WorkGallery.tsx`, `work-gallery.css`, `work-programmes.css` (retained hero), `WorkExhibition.tsx`, `work-exhibition.css`, `WorkCategory.tsx`, `work-category.css` and the Works data modules. This document records source values; it does not assert a fresh browser verification.

## Do's and Don'ts

### Do:

- **Do** retain the paper ground, warm ivory accents and Inter Tight Works typography.
- **Do** present supplied artwork in full-size cover fields with visible captions and original color on phones.
- **Do** keep 44px navigation targets, visible focus and reduced-motion alternatives.
- **Do** use the existing category assignments and preserve collection context through project details.

### Don't:

- **Don't** replace the retained Works hero or its model interactions as part of gallery refinements.
- **Don't** invent projects, client outcomes or metrics to fill a collection.
- **Don't** reintroduce floating, tilted or staggered exhibition layouts into the stable project catalogue.
- **Don't** treat the sidecar's synthesized tonal ramps as implemented palette tokens.

### Desktop project stacks

At widths of 1024px and above with motion allowed, project previews within each Works category and full category archive use native sticky cards. Incoming cards cover the previous project, which scales to .96 and dims to .5 through ScrollTrigger. The overview computes card offsets from the sticky category heading; archives use a 110px top offset. Keyboard focus brings the focused card above adjacent cards at full scale and opacity. Mobile and reduced-motion layouts remain ordinary vertical lists.

## Approved default identity — 17 December 2026

The canonical palette is `lib/studio/brand-palette.json`; `app/brand-palette.css` supplies the matching CSS defaults and contrast roles. Primary burgundy is #5D0007; accent #B8323C; secondary warm ivory #8A111B. Navigation uses #290306 with #3D171C borders. Saved draft and published themes are updated independently, preserving their respective content, assets, fonts and links. Previous Publish history is cleared after a private recovery backup. Git history and project artwork remain intact.

## Warm ivory migration — 17 December 2026

Only paint and material color are updated. See `docs/cream-theme.md` for the mapping and QA. Geometry, content, fonts and motion remain unchanged. The saved draft and published documents receive the palette independently; all non-color content and media remain intact. Publish history is preserved, with a checkpoint before the theme update.

## Shared dark garden footer — 17 December 2026

The footer is a full-viewport dark scene modelled on the immersive-g.com closing footer. Ground #030303, text #E8E8E8, secondary text at 50%. It is deliberately independent of the ivory palette and of the Studio "Footer background" role. The supplied flower model renders over the dark ground; a plain dark ground is the loading and failure state.

Content: the inquiry email centred at 46.75% height in a Times serif (24px to 58.5px, 3.06vw); studio, location and the Terms and Privacy links centred low at 14px; Newsletter bottom left; Instagram and LinkedIn bottom right. Removed: logo, footer navigation, closing headline, copyright line, arrow icons and the copy button. Terms and Privacy stay because the footer is the only in-site link to them.

Motion: clicking the email copies it; the email fades to 60% and draws an underline on hover. On fine pointers with motion allowed, a footer cursor replaces the native one: an 8px dot that trails the pointer, a 44px ring over links and buttons, a dark disc reading "Click to copy" then "Copied" over the email, a squeeze on press and a ripple on click. The native text cursor returns over the newsletter input. Small links roll to an identical copy on hover. The email, address lines and corner links rise in with a stagger and reverse when scrolled away. Newsletter replaces the email in place and its corner toggle reads Close; subscriptions are reported as unavailable. Reduced motion removes parallax, entrances and transitions. Project detail pages still omit the shared footer. Details: `docs/footer-experience.md`.
