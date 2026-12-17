---
name: Neuvo Haus
description: Established crimson and paper identity, documented through the Works exhibition and collections.
colors:
  neuvo-paper: "#FFF9F7"
  neuvo-paper-raised: "#FFFFFF"
  neuvo-paper-muted: "#F4E9E8"
  neuvo-crimson: "#B8323C"
  exhibition-crimson: "#3F0005"
  exhibition-link-hover: "#B8323C"
  exhibition-ink: "#f0eee5"
  collection-ink: "#191416"
  exhibition-light: "#F0EEE5"
  collection-label: "#777074"
  exhibition-current: "#F0EEE5"
  exhibition-current-ink: "#3F0005"
  app-ground: "#F4E9E8"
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
    textColor: "#F0EEE5"
    padding: "12px 0"
  collection-link-hover:
    textColor: "{colors.exhibition-link-hover}"
  discipline-current:
    backgroundColor: "{colors.exhibition-current}"
    textColor: "{colors.exhibition-current-ink}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
  artwork-plate:
    rounded: "{rounded.artwork}"
---

# Design System: Neuvo Haus

## Overview

**Creative North Star: "The crimson project catalogue"**

This name describes the revised Works direction: a continuous crimson gallery with one featured project per discipline, native sticky headings and full-width image fields. Complete category collections use an crimson introduction followed by a stable project index on paper. The established typography, crimson and paper palette carry the studio identity.

This is a source-based record of the existing brand and completed Works surface, not a site-wide audit or a new visual world. The original `/work` hero, its copy, model and interactions remain unchanged; page strategy lives in `.impeccable/briefs/work.md`.

**Key Characteristics:**

- One featured artwork field per discipline with visible project captions.
- Paper and crimson surfaces with flat tonal separation.
- Stable desktop index rows and a single-column phone layout.
- Scroll motion with reduced-motion alternatives and visible keyboard focus.

## Colors

The palette pairs warm paper archives with one continuous crimson exhibition ground.

### Primary

- **Brand Crimson** (`--neuvo-olive`, retained as a compatibility name): shared accent from `app/brand-palette.css`.
- **Exhibition Crimson** (`exhibition-crimson`): the main gallery and category introduction. Category navigation uses it for its active pill. Exhibition collection links use `exhibition-link-hover` on fine-pointer hover.

### Neutral

- **Paper**, **Raised Paper**, **Muted Paper**: shared root surface tokens; category archives and the Works closing section use Paper.
- **Exhibition Ink**: light text on the crimson gallery. **Collection Ink**: dark category text on paper. **Exhibition Light**: category introduction and active category navigation text.
- **Collection Label**: category project notes and the continuation label.
- **Exhibition Current** and **Exhibition Current Ink**: pale active exhibition navigation pill and its dark label. **App Ground**: the category continuation surface.

Artwork grounds are project-specific values in `lib/work-presentation.ts`; do not replace them with a uniform panel color. The sidecar's synthesized tonal ramps are panel metadata, not additional shipping CSS tokens.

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

Artwork fields clip to 12px corners and use `object-fit: cover` without internal padding. The crimson exhibition shell has 28px top corners, reducing to 20px on phones. Discipline navigation retains 999px pills; collection actions are underlined text links. Hairline separators organize navigation, project captions, archive rows and category metadata.

## Components

- **Discipline navigation:** compact round text links, minimum 44px hit height. Exhibition links use 10px 16px padding; category links use 10px 18px. `aria-current` gives exhibition links a pale `#F0EEE5` fill with `#3F0005` text; category links use crimson with light text. Inactive hover fills are `#F0EEE520` and `#B8323C25` respectively. Exhibition links press to scale .97.
- **Collection link:** “Explore more projects” pairs text and a northeast arrow in a minimum 44px underlined link, with 12px 0 padding and a 24px gap. Fine-pointer hover changes text to `#B8323C` and translates the arrow `(3px,-3px)`. Phone links use 13px text with a 20px gap.
- **Artwork field:** a linked cover image with a caption and project action. Exhibition images use `grayscale(1) sepia(.18)` and return to original color over 350ms on fine-pointer hover or keyboard focus. Phone artwork is always in original color. Category artwork stays in original color; its caption arrow translates `(3px,-3px)` on fine-pointer hover.
- **Collection return:** a 44px minimum-height text link with a left arrow. Category pages link back to `/work#<category>`; details opened from archives carry `from=<category>&collection=1` so back/next navigation retains the source collection.
- **Closing invitation:** a paper field with oversized dark text and an underlined contact link.

Exhibition links show a 2px `#B8323C` focus outline at 6px offset; the paper closing section and category links use 2px `#B8323C` at the same offset. Links in crimson category introductions use the pale outline. Do not rely on the custom cursor to communicate clickability.

Shipping raster provenance: `public/images/work-import/p-1.jpg` through `p-8.jpg` were imported from the user's `neuvo-worksds.zip`. Existing project identities and assignments are data, not placeholder content. No catalog seed, generated comp or fabricated project claims underpin this surface.

Source record: `app/globals.css`, `app/layout.tsx`, `components/work/WorkGallery.tsx`, `work-gallery.css`, `work-programmes.css` (retained hero), `WorkExhibition.tsx`, `work-exhibition.css`, `WorkCategory.tsx`, `work-category.css` and the Works data modules. This document records source values; it does not assert a fresh browser verification.

## Do's and Don'ts

### Do:

- **Do** retain the paper ground, crimson accents and Inter Tight Works typography.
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

The canonical palette is `lib/studio/brand-palette.json`; `app/brand-palette.css` supplies the matching CSS defaults and contrast roles. Primary burgundy is #5D0007; accent #B8323C; secondary crimson #8A111B. Navigation uses #290306 with #3D171C borders. Saved draft and published themes are updated independently, preserving their respective content, assets, fonts and links. Previous Publish history is cleared after a private recovery backup. Git history and project artwork remain intact.
