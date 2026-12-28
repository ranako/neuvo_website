# Website Studio

Open `/admin` on the running website. The public design and original content remain the defaults until a release is published.

## First sign-in

For local SQLite storage, opening `/admin` creates a random one-time setup key at `.studio/setup-key`. Hosted Supabase sign-in uses confirmed **Supabase Authentication users** and `STUDIO_ADMIN_EMAILS`; see [Supabase setup](SUPABASE-SETUP.md). The following setup-key instructions apply only to local SQLite. Read that local file, enter its value in the setup screen, and choose your owner email and a password with at least 12 characters. There is no default password. Only the first owner can be created through setup. The key is never included in a browser bundle or public response.

When `STUDIO_DATA_DIR` is configured, the setup key is at `<STUDIO_DATA_DIR>/setup-key` instead. The local SQLite fallback has one owner account, no email verification, and no additional-user or email-change interface. Hosted accounts are managed in Supabase Authentication. For password recovery, run `node scripts/studio-recover-owner.cjs owner@example.com` in a private server terminal with the same `STUDIO_DATA_DIR` as the website. It replaces that existing owner's password with a generated one shown only in that terminal and revokes all sessions. It does not delete content or media. Treat the displayed password as a secret.

## Editing

- **Pages & content:** choose a page, find its section, then edit its media, text or links. See the workflow below.
- **Brand Studio:** shared logo, favicon, brand name, semantic colors, and built-in or uploaded font families. Empty overrides preserve the existing design. Global branding is a default; baked image/video artwork must be replaced separately.
  Colors are grouped into **Surfaces**, **Text**, **Accents** and **Work & navigation**. **Edit hero background** opens **Page background** in Surfaces; this changes the 3D relief's base tone while preserving its texture and trails. Model material retains its separate setting in **3D & background**. Hover a color row to outline affected preview areas without expanding it. Focus within the row or use its info button to show the explanation and affected-area count; Escape dismisses the details. Highlights do not edit, save or publish colors. If no affected area is found, try another page or open the relevant menu.
  **Find colors in preview** is checked by default in Brand Studio. Click text, a background or a control to find its shared color: the editor switches to the matching category and focuses its hex input. Hex editing keeps focus as valid values update the draft; incomplete values revert on blur. Related colors appear under **Selected from preview** when available. Uncheck Find colors to use **Browse preview** for menus and links. Clicking artwork explains that its colors are managed separately. Other Studio tabs keep their normal browsing behavior.
  **Typography:** drop or browse for a TTF, OTF, WOFF or WOFF2 font file (up to 5 MB). Plain text files are not fonts. The browser checks that it can read the font, and the server checks its format before retaining it in media storage. Tick **This upload is a variable font** for a file with multiple weights. Select the uploaded font independently in **Heading font** and **Body font**; each has a **Your uploaded fonts** group. Save the draft to retain the font registry, then publish when the preview is ready. Removing a font from the brand resets any role using it to Original typography; stored files and saved releases are retained. Font settings do not replace text baked into images, SVG lettering or video.
- **3D & background:** material color, roughness, metalness, exposure, size, rotation speed, pointer response, ambient trails, self-contained GLB model and sculptural background. Settings are sent to all existing scene iframes. Original assets are retained when override fields are empty.
- **Media:** validated PNG/JPG/WebP/AVIF/GIF/SVG, MP4/WebM and GLB uploads, up to 30 MB, plus font uploads up to 5 MB through Typography. SVG must be self-contained; scripts and external references are rejected. GLB textures and buffers must be embedded. Existing source assets remain in `public`; uploaded assets are stored in the private local data directory or private Supabase bucket and served through stable media URLs. Uploaded media URLs are public, so do not upload confidential material.
- **Brush lettering:** authored handwriting paths are artwork. Upload replacement lettering through its Story media field; changing words does not automatically generate new pen-stroke paths. Original drawing animation stays intact when no replacement is selected. Replacements display as supplied artwork.
- **Publish history:** save a draft, preview, then publish one combined document. Each publish retains the previous live document. Restore a release to draft, inspect, then publish it. Retained media is intentionally not deleted because releases may still reference it.

The history screen lists the latest 50 previous releases. Older release rows remain in the database.

The editor changes existing content, media and brand/scene settings. New page layouts, new animation mechanics, new programme routes and new project records remain code-defined. Cal.com account settings and the Resend sending key are managed outside Studio. The contact form sends to `hey@neuvohaus.com` independently of the public email links in Studio.

### Pages & content workflow

1. Choose a **Page** from Main pages, Programmes, Project collections or Projects. **Images & video** opens first; switch to **Text** or **Links** as needed. Wait for the preview to register the page's content.
2. Find a section in the thumbnail directory, or search by section name, item label or current value within the selected content type. Open a section to see its fields; **All sections** returns to the directory. Section names come from the rendered page's headings or familiar labels such as Introduction, Selected work, Navigation and Footer, with source-based labels as a fallback.
3. For an image or video, inspect its preview and choose **Replace media**. Choose **Use this asset** for an existing upload, or upload a new file to select it immediately. Expand **Media address** to inspect or enter its URL directly. Edit paragraphs as plain text and links as page paths, website addresses, email or phone links. **Restore original** removes that field's override in the draft.
4. Use the media field's **Show in preview** arrow to scroll to and highlight its visible item. Alternatively, turn on **Choose directly in preview** (or the preview's selection checkbox), then click an editable item: its content type, section and field open automatically, and selection mode turns off. Leave selection off to browse menus, tabs and internal pages. Hidden items must be opened in the preview before they can be located there.
5. Expand **More content → Include hidden content** to include catalogued menu, tab and other page-state fields. A missing thumbnail or empty content type does not mean the page has no editable content; try another type or open the relevant state in the preview.
6. Inspect the live draft in desktop or mobile preview, then click **Save draft** to retain changes. Nothing is autosaved or published by editing or selecting media. Click **Publish changes**, optionally add a release note, and confirm **Publish website** to publish the combined content, branding and scene settings. Publishing also saves any unsaved draft changes.

The embedded Studio preview skips the loading intro so content is accessible immediately; the public site's intro remains unchanged. The editor retains the existing Studio's Archivo typography, olive actions, paper panels and bordered controls. It does not redefine the public site's design system. `SiteText` keeps the public text structure without adding wrapper elements.

### Page and section color workflow

1. Open **Brand Studio**, choose a **Preview page**, and wait for its draft to load. Shared colors remain in Surfaces, Text, Accents and Work & navigation. **Page & section colors** lists the additional paints used on that page, including programme pages, Works categories and project artwork backgrounds.
2. Choose a **Section**, or search for a background, text or border. Keep **Find colors in preview** on and click a painted area to open its matching color. For menus and links, switch to **Browse preview**, open the state, then turn Find colors back on.
3. Hover or focus a color row to outline matching areas. Open its info button and choose **Show in preview** to locate the section. One control can affect repeated lettering, matching elements in a section, or a selector shared by several pages; inspect affected pages before publishing.
4. Use the swatch or enter a six-digit hex value. Valid values update the live draft; incomplete text returns to the current value on blur. Transparent paints retain their original transparency. **Reset** removes the override and restores the original authored paint.
5. Check desktop and mobile preview, **Save draft**, then use the existing publish workflow when ready. Finding, highlighting, editing and resetting colors do not publish changes.

Image and video pixels require **Replace media** in Pages & content. A project background is separate from its image. Scene material and sculptural settings remain in **3D & background**. See [color coverage and implementation boundaries](STUDIO-COLOR-COVERAGE.md) for persistence, maintenance and verification details.

Works artwork links expand the selected artwork and dock it into the project detail view. They bypass the page-name curtain; ordinary page navigation retains that curtain using the shared brand palette. Keyboard activation and reduced-motion navigation open the destination immediately. The Studio preview continues to browse without public route transitions.

## Storage and hosting

Requires Node.js 22.13+ with `node:sqlite` support; developed and tested on Node 24.18. The local fallback uses SQLite WAL, transactions for publishing, optimistic revisions for draft conflicts, scrypt password hashes, hashed expiring HttpOnly sessions, same-origin write checks and sign-in rate limits.

`STUDIO_DATA_DIR` can set an absolute persistent directory; default is `.studio` in the project. Keep that directory outside Git. Back up the database using SQLite's backup facilities and include the media files. Restore the whole data directory together. A release rollback restores content; it is not a database disaster-recovery backup.

Deploy on a **single Node server with a persistent writable disk**. Ephemeral/serverless filesystems such as ordinary Vercel function storage are not supported by this storage adapter. Multiple replicas require a shared database/object-storage adapter before deployment. HTTPS is required for production; session cookies are Secure when served over HTTPS. When using a reverse proxy, preserve the canonical Host and Origin consistently. Do not serve `.studio` as static files.

On Vercel, the public website renders its original content without opening SQLite. `/admin` shows a storage-configuration notice and admin data endpoints return 503 until a hosted storage adapter is implemented and connected. This is a public-site availability safeguard, not a cloud database implementation. Local draft/published changes and uploads are not transferred to Vercel by Git. Do not point `STUDIO_DATA_DIR` at `/tmp`; that would not make sessions, content or uploads durable.

## Development

`npm run dev -- --port 3001`

`npm run build` then `npm run start -- --port 3001`

Existing content IDs must stay stable during subsequent development. New editable text uses `SiteText`; new editable image/link elements use `SiteElement`. Repeated elements can supply `cmsInstance` for independent overrides. `useSiteValue` supports text used before word splitting. `useSiteAsset` supports prepared artwork such as brush lettering.

## Verification

`scripts/test-studio.cjs` targets an isolated fixture server at port 3010 and expects `STUDIO_DATA_DIR=<project>/.studio/test-fixture`. It checks protected endpoints, setup/login, invalid configuration, cross-origin writes, conflicting saves, draft isolation, publishing, upload validation and restoration. Never aim this fixture script at the live website database.

After a successful production build, start the fixture in one PowerShell terminal:

```powershell
$env:STUDIO_DATA_DIR = Join-Path (Get-Location) '.studio/test-fixture'
npm run start -- --port 3010
```

In a second terminal, run `node scripts/test-studio.cjs`. Stop the fixture server when finished. The fixture account is not created in the real website database.


For Supabase/Vercel storage, see [SUPABASE-SETUP.md](SUPABASE-SETUP.md).

Hosted authentication tests: `STUDIO_LIVE_AUTH_TEST=1 node scripts/test-studio-supabase-auth.cjs` creates temporary Auth test users in the configured project, sends no emails, checks approved and unapproved sessions without editing site content, and deletes its test users. Run only against a project you administer.

Signed-in preview regression: `scripts/test-studio-preview.cjs` uses a disposable Supabase Auth account on an isolated local server (3010), checks all Studio panels, switches preview pages, edits founder-story text without saving, and checks reload/mobile preview. Set `STUDIO_LIVE_AUTH_TEST=1`; install Playwright for testing or set `STUDIO_PLAYWRIGHT_MODULE` to its module path. Optionally set `STUDIO_BROWSER_EXECUTABLE` to an installed Chromium executable. The test removes its temporary Auth user.


### Navigation highlights and service-pill colors

In **Brand Studio → Colors → Work & navigation**, **Active navigation background** and **Active navigation text** independently control the selected main-navigation item and the active programme card. The menu background remains separate. In **Accents**, **Brand service pills** controls Branding, Web, Logo and Graphic & Motion; **Product service pills** controls UI/UX and App. Empty overrides inherit the existing raised paper, primary text and deep accent colors.

Programme cards use translucent surfaces and an 18px backdrop blur, with a light, readable active state and an opaque fallback when backdrop filters are unavailable. The six homepage service anchors make one clockwise circuit every 48 seconds on desktop after the existing entrance settles. Labels remain upright; their existing previews and links remain intact. Hover or keyboard focus pauses the circuit, and offscreen/hidden-page animation stops. Tablet, phone and reduced-motion layouts retain their static presentation. No document is saved or published by these changes.

Validation: production build passed; full-cycle spacing/bounds checked at 1024, 1440 and 1920px, with clockwise movement, hover/focus pause, tablet/mobile/reduced-motion fallback, programme-card blur, active contrast and menu close behavior tested in the browser. Four new color variables were independently changed and restored against their live elements.


### Transparent programme links and perimeter labels

Programme cards now have no background fill or decorative wash in normal, hover, current-page or focus states. They remain native links with descriptive names, an internal-navigation arrow, `aria-current` plus a check mark/stronger outline for the current programme, and a visible inset keyboard-focus outline. The directory is a labelled region with a real heading and named list; decorative navigation numbers are hidden from assistive technology.

Desktop outside-focus labels sit near the outer ellipse. Placement measures the labels and the largest service pill, then leaves clearance for the moving pills throughout their full orbit. The labels use a light 0.5px blur which clears on hover. Mobile keeps the readable, static list without blur; reduced motion positions the labels without transition. Viewport/font-size changes recalculate spacing without changing the surrounding section layout.
