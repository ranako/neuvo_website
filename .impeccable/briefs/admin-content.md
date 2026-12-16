# Pages & content: section-first media editing

Mode: Operate. Local extension of the existing olive/paper Studio, not a replacement brand system.

Confirmed: the user primarily replaces images and videos; finding the correct section or field is the main difficulty. Preserve authentication, drafts, publishing, media validation, all other admin areas and public layouts.

References: Sanity Presentation Tool's contextual click-to-edit and structured content; Webflow's simplified content-editing mode. Existing source media and real preview content provide imagery.

## Direction contract

THESIS: Find the section before editing the field. Replace the undifferentiated field dump with a media-first section directory and focused section inspector.

OWN-WORLD: Existing Studio Archivo, olive actions, paper panels and restrained full borders. Recognizable thumbnails do the visual work. No decorative dashboard metrics or new visual identity.

STORY: Choose a page, find its section, recognize its artwork, replace it, inspect the live draft, then explicitly save/publish. Text and links remain available. Preview selection opens the matching section automatically.

FIRST VIEWPORT: Keep the existing sidebar and toolbar. The left editor begins with a grouped page chooser, three content-type controls, search and a section directory. The right side remains a large live preview with a clear select/edit control. Show loading, no-result and no-media states honestly.

FORM: seed: none (pinned). Local scope fixed by “admin page's pages and content section”, “Mostly images and videos” and “Finding the right section or field”. Preserve the established two-pane workspace; change navigation and field presentation within it.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Verification: signed-in temporary Auth user; no production content writes. Desktop and phone screenshots after preview loading completes; section navigation, search, replace/picker, preview selection, text edits, URL fields, reset, keyboard/reduced motion, page switching and existing auth checks. A finish reviewer and incumbent-system documentation check close the extension; DESIGN.md is preserved.

Completed: production build and authenticated browser regression passed. Verified section open/back keyboard focus, preview-to-text selection, no-result search, image replacement/reset, UUID-backed MP4 playback/reset, live founder text edits, all preview routes, other Studio panels, reload and mobile. Content POST requests were blocked during tests; disposable Auth accounts were removed. Final finish review: ship. Documentation/inheritance review: pass; updated docs/WEBSITE-STUDIO.md only. Detector ran once with advisory findings and no required findings. Authenticated captures used a disposable real-browser session because the screenshot CLI cannot carry Studio authentication. No new shipping raster assets.


## Color system extension — 16 December

Mode: Operate. Local redesign inside the existing Studio.

THESIS: Find the color by what it paints. Group the palette instead of making users scan twelve identical oversized cards.

OWN-WORLD: Preserve Studio Archivo, olive actions, paper panels, standard controls and full selected borders.

STORY: Use Edit hero background or click a preview element, land on its color, change it, inspect the draft, explicitly save and publish.

FIRST VIEWPORT: Colors heading, one-line guidance, direct hero-background action, four compact category buttons, three relevant rows. Details open on demand; hover must not shift the list.

FORM: Surfaces, Text, Accents, Work & navigation. Existing semantic roles, info buttons, reset, preview picking and hover highlights stay functional. No other admin or public layout changes.

FINISH: Verify the actual 3D background renders a light and a colored tone; screenshot desktop and mobile; test color selection across categories, keyboard, reset and no unintended saves. Finish review and narrow Studio documentation update preserve root DESIGN.md.

Verified: production build and authenticated color regression passed, including automatic category selection/focus, hover without row expansion, stable hex editing and browsing menus. Standalone WebGL pixel checks confirmed light #eeeeee (mean RGB 210/209/207) and blue #224466 (24/67/104). Final desktop/mobile captures show the formerly black hero now light with its relief intact. The shader correction sets Vector3 RGB components explicitly rather than copying a Color object. Final reviewer verdict: ship, including queued post-category focus. Documentation/inheritance review: pass; root DESIGN.md and PRODUCT.md unchanged. No content saved or published, and no shipping raster added.
