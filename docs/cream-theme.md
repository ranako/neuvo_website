# Warm ivory theme — 17 December 2026

This migration changes paint, not the site composition. The palette is centralized in `lib/studio/brand-palette.json`, with CSS compatibility aliases in `app/brand-palette.css`. Existing legacy token names remain valid. No dependencies, routes, copy, font settings, section ordering or animation timelines were changed.

| Before | After | Why |
| --- | --- | --- |
| Crimson and dark shared surfaces | Ivory page ground, Porcelain raised surfaces and Sand alternates | Apply the approved warm editorial palette without rearranging components. |
| Shared navigation/footer background | Separate Navigation background/text and Footer background roles | Light navigation and a charcoal footer need independent controls. |
| Light gallery text inherited globally | Separate Gallery text role, Charcoal on Porcelain | Keep work headings readable while preserving original project colors. |
| Burgundy metallic emblem | Stone material base with the same chrome shader and environment | Make the existing emblem natural against a light surface. |
| Dark-theme cursors and curtain paint | Charcoal/light contrast pairs and a pale route curtain | Preserve precision, inversion and the same transition choreography. |
| Hardcoded old brand paint | Shared theme roles wherever practical | Keep future Brand Studio edits consistent across sections. |

## Approved palette

Ivory `#F3EFE6`, Porcelain `#FAF8F3`, Sand `#E9E1D3`, Charcoal `#292822`, Warm Grey `#777166`, Bronze `#B49A72`, Stone `#DED5C6`, Dusty Beige `#D8CBB8`.

Warm Grey gives only 4.22:1 on Ivory and 3.73:1 on Sand, so small secondary copy uses an 80% Warm Grey / 20% Charcoal mix. The supplied Warm Grey remains the editable source color. Bronze is reserved for restrained decoration, metal details and accents on dark surfaces. Existing focus outline geometry is retained with Charcoal where a pale accent would be hard to see.

The 24 color roles include independent navigation foreground/background, current-navigation surface/text, gallery foreground/background, footer background, borders, hover surface and Brand/Product pill surfaces. The existing 3D material color remains independently editable in 3D & background. Color-preview selection recognizes the new gallery text role. Older saved documents fall back to their previous navigation/dark-text relationships until they are migrated or edited.

## Preservation and deliberate exceptions

- Project data, images, photos, models and video files are unchanged. No cream overlays or new filters were added to artwork or photographs. Existing hover treatments are retained.
- Captions positioned over artwork retain Ivory on their existing neutral Charcoal scrim; surrounding gallery headings use Charcoal. Recoloring those captions dark would make them disappear over dark client artwork.
- The existing first-load intro video and footer night illustration retain their authored colors. The footer ground/fade is Charcoal with Ivory primary text, Beige secondary links and a restrained Bronze phrase.
- Existing 3D geometry, lighting intensities, motion, interaction, tone mapping and grain are preserved. Only material/base-tone colors changed. WebGL output naturally varies with lighting and film processing.
- Contact scheduling remains an external provider iframe using its existing light theme. Internal provider controls were not restyled.
- No contact messages, bookings or authentication accounts were created during testing. Fresh test browsers cannot exercise the signed-in admin publishing workflow; schema, preview messaging and the database migration are checked separately.

## Verification

The live pre-change site was captured as the baseline. `scripts/test-cream-theme.cjs` compares 60 route/viewport combinations at 1440, 820 and 390 pixels, asserting unchanged main content, section/headline geometry, font family, size, weight, line height and tracking. It also checks horizontal overflow and browser exceptions. Local private snapshots and screenshots are intentionally excluded from Git.

Axe text-contrast scans across Home, Works, a category and project, Our Story, Why Us, Contact, Branding, UI/UX, Pricing, Privacy and Terms reported no violations. This is a supporting check, not a claim that every image/gradient or third-party control is accessibility-certified. Actual browser screenshots were reviewed for the 3D hero, gallery, navigation and footer. Production compilation, search/discovery and navigation/project smoke checks are recorded in the implementation session.

The theme migration updates draft and published color settings independently, preserving each document's content/assets and all other scene settings. It creates a pre-theme checkpoint in Publish history and a private local recovery snapshot. It does not publish unrelated draft content or erase history. Concurrent document revisions are protected from silent overwrite.

Final local checks passed: 60 unchanged-content/layout/type comparisons; 32 no-JavaScript search routes; normal-motion model material/autorotation/spin and project expansion; service-pill orbit geometry, hover/focus pause, tablet/mobile/reduced-motion variants; transparent programme links and current/focus semantics. The first concurrent full-orbit test missed a moving hover target under load; an isolated rerun passed at 1440 and 1920 pixels, with the earlier 1024-pixel pass retained. No animation code was changed.
