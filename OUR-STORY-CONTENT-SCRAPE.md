# Our Story — below-hero Figma extraction

Source: https://www.figma.com/design/P4pUrtb1zfQdLQVnEwhZkp/gg?node-id=221-752

Inspected 6 November 2026. Hero excluded. This is a source capture, not an implementation update. Copy below preserves source wording, including grammar and capitalization where exposed by the layer panel. Visual layout observations are distinguished from exact layer text. No images were exported in this pass.

## File structure and reading order

Page 1 contains several separate frames that visually form the page:

1. `our story` — `221:468`: hero, story, journey, expertise. Hero not included here.
2. `About Us 0.2` — `221:667`: white founders/FAQ/footer composition.
3. `Frame 421` — `221:752`: founders card group, separately placed over that composition. Figma selection label shows **1200 × 798 Hug**.
4. Mission and values are standalone text layers to the right of the page. Do not silently insert them as on-page sections.

Below-hero sequence: Our Story → portrait collage → Our Journey → expertise heading → four expertise cards → Meet our Founders → FAQ → Ask Us → footer.

## 1. Our Story

Frame: `About Us 0.1`, `221:498`.

Heading consists of `Our` (`221:506`) and `Story` (`221:504`).

### Exact paragraphs

`221:507`:

> Neuvo Haus began with a simple realization: there is a difference between making something look good and making something work.

`221:508`:

> The early work came from visual design—logos, graphics, interfaces, motion and digital experiences. But with every project, the same problem kept appearing. Businesses were not necessarily lacking design. They were lacking clarity.

`221:513`:

> Their brands looked disconnected. Their websites communicated too little. Their identities followed trends instead of expressing what made the business different.

Collage annotation, `221:512`:

> Different Thinking Better outcomes.

### Composition observed

- Near-black background, white text.
- Small `Our` above larger `Story`; stacked and offset.
- First paragraph starts on the left. Second paragraph is shifted right and right aligned. Third returns left.
- Three overlapping black-and-white photographic portraits beneath the paragraphs.
- Left portrait is largest and highest; center overlaps it and extends lower; right portrait is narrower and raised relative to center.
- Thin pale outlines around image rectangles.
- Small tilted annotation near the upper right of the collage; part red, part white.
- Large breathing space before Our Journey.

### Image layers

| Node | Layer | Status |
| --- | --- | --- |
| `221:509` | Rectangle 331 | Portrait image fill; binary not exported |
| `221:510` | Rectangle 332 | Portrait image fill; binary not exported |
| `221:511` | Rectangle 333 | Portrait image fill; binary not exported |
| `221:499` | AdobeColor-My Color Theme 1 | Image layer in story frame; use/visibility not confirmed |

Additional shapes: Ellipse 60 (`221:503`), Ellipse 61 (`221:505`), Mask group with Rectangle 42 (`221:502`) and Rectangle 41 mask (`221:501`). Shape presence is confirmed; exact fills and purpose require inspection access.

## 2. Our Journey

Frame: `Frame 409`, `221:514`.

Heading layers: `Our` (`221:646`), `Journey` (`221:647`).

### Exact copy

Content heading: `The Beginning` (`221:659`).

`221:665`:

> What started as a simple idea grew from a passion for design, technology, and creating work that feels different

`221:666`:

> An idea driven by curiosity, creativity, and ambition.

### Timeline labels, top to bottom

| Label | Node |
| --- | --- |
| The Beginning | `221:660` |
| Exploration | `221:662` |
| The Realization | `221:663` |
| The Shift | `221:664` |
| Today | `221:661` |

### Composition observed

- Continues the near-black background.
- Stacked heading at left: upright `Our`, italic `Journey` beneath.
- A tall, thin, winding S-shaped line on the right with five circular milestones.
- The Beginning and Today labels are white; intermediate labels muted gray and italic.
- Beginning marker appears bright white with a halo/ring; Today glows red.
- Labels alternate sides along the curve.
- The Beginning content appears at the left around the timeline’s middle height.
- Supporting closing sentence is narrower and right aligned under that text.
- Only Beginning body copy exists in the inspected layers. Additional per-milestone stories or hover/scroll state behavior were not confirmed.

## 3. Expertise

Exact heading, `221:517`:

> Area Where Expertise Meets Neuvo

Exact subtitle, `221:518`:

> Multidisciplinary expertise across strategy , creative , technology

### Exact card lists

Visual order is **CLIENT → STRATEGY → CREATIVES → TECH**. Layer order differs from visual order.

| Card | Items in visible order | Text node IDs |
| --- | --- | --- |
| CLIENT | Discovery; Consultation; Collaboration; Partnership; Growth | `221:627`, `221:629`, `221:631`, `221:633`, `221:635` |
| STRATEGY | Brand Strategy; Brand Positioning; Creative Strategy; Audience & Market Research; Digital Strategy | `221:537`, `221:539`, `221:541`, `221:543`, `221:545` |
| CREATIVES | Brand Identity; Digital Experience Design; Art Direction; Branding; Motion graphic | `221:567`, `221:569`, `221:571`, `221:573`, `221:575` |
| TECH | Web Development; Digital Product Design; Design Systems; Interactive Experiences; Creative Technology | `221:597`, `221:599`, `221:601`, `221:603`, `221:605` |

Card title layer IDs: CLIENT `221:626`, Strategy `221:536`, Creatives `221:566`, TECH `221:596`.

### Composition observed

- Large left-aligned white heading over two lines; `Neuvo` is red italic.
- Small white subtitle directly below it.
- Four compact white cards in one horizontal row, evenly spaced.
- Each card has softly rounded corners, a red brand symbol and black title at top left.
- Five list entries separated by faint horizontal rules.
- Bottom repeats the card title and red symbol rotated 180 degrees, like a playing card. These are **not** INPUT / ALIGNMENT / EXPRESSION / BUILD labels.
- Duplicate bottom-title nodes: CLIENT `221:645`, Strategy `221:547`, Creatives `221:585`, TECH `221:615`.
- Strong red glow behind/beneath cards fades to pale pink and then white, transitioning into the founders section.
- Gradients are part of the supplied reference and should be preserved.

## 4. Meet our Founders

White background. Heading layers: `Meet our` (`221:669`) and `Founders` (`221:668`). `Meet our` is smaller italic and offset right; `Founders` is large, bold, upright.

Exact introduction, `221:723`:

> Three minds. One vision. We're a small team of dreamers, builders and creators - united by the belief that design, technology and strategy can shape a better tomorrow.

Card group: `Frame 421`, `221:752`, **1200 × 798 Hug** as displayed by Figma. Three equal-width cards in a row, separated by generous horizontal gutters.

### Founder 1

- Card frame: Frame 418.
- Role, `221:757`: `co-founder Creatives lead & ceo`
- Name, `221:758`: `Niloy DAs` (layer text); visually styled as Niloy Das.
- Biography, `221:760`:

> A designer at heart and a problem solver by instinct. Niloy leads Neuvo Haus, shaping its creative direction and turning ideas into meaningful digital experiences.

- Portrait: Rectangle 338, `221:754`.

### Founder 2

- Card frame: Frame 420.
- Role, `221:776`: `co-founder & COO`
- Name, `221:777`: `Kenil Patel`
- Biography, `221:779`:

> The operational force behind Neuvo Haus. Kenil turns ideas into structured plans, keeps the team moving, and helps transform creative vision into real progress.

- Portrait: Rectangle 338, `221:773`.

### Founder 3

- Role, `221:795`: `co-founder & CtO`
- Name, `221:796`: `Rana Shivam Raj`
- Biography, `221:798`:

> The technical mind behind Neuvo Haus. Shivam builds the systems and technology that bring our creative ideas to life and help the studio scale.

- Portrait: Rectangle 338, `221:792`.

### Card appearance

- Large portrait first, then small red uppercase role with wide tracking, black name, short thin red divider, biography, and black LinkedIn/Instagram icons.
- Portrait background fades from white at top to vivid red at bottom.
- The same person’s portrait is repeated in all three reference cards. Do not assume the repeated photograph is an authenticated portrait of each named founder.
- LinkedIn and Instagram vector groups exist on all cards. No actual profile destinations were exposed in the inspected layer text.
- Image binaries and exact color stops remain unavailable.

Additional text layers in the same white composition:

| Text | Node |
| --- | --- |
| Bright & Creative | `221:670` |
| Sincere & Pure | `221:671` |
| Simple & Friendly | `221:672` |
| Aligned & Effortless | `221:673` |

Their intended rendered placement/visibility was not confirmed; retain them as source notes rather than inventing a section.

## 5. FAQ

Small outlined rounded label: `FAQ` (`221:699`).

Exact heading layer, `221:696`:

> The Common Question Answer With Neuvo Pov

Visually broken into: `The Common` / `Question Answer With` / `Neuvo Pov`. Final line is red bold italic; preceding lines black bold.

### Questions, in visual order

| Number | Exact question | Node |
| --- | --- | --- |
| 01 | What problem does Neuvo solves | `221:722` |
| 02 | Why should I choose Neuvo over a traditional agency? | `221:702` |
| 03 | How does Neuvo approach a new project ! | `221:703` |
| 04 | What makes Neuvo’s work different !? | `221:704` |
| 05 | Why Neuvo ? | `221:705` |

### Visible answer for question 01

`221:701`:

> Most brands don’t have a creativity problem—they have a clarity problem. We transform ideas into meaningful visual experiences that make brands easier to understand, remember, and connect with. From branding and UI/UX to digital experiences and content, we make creativity work with purpose

No answers for 02–05 were present in the inspected expanded frame. Do not substitute invented answers and call them scraped content.

### Composition and state observed

- White background with wide side margins.
- Five numbered rows, 01–05.
- First row expanded in a solid vivid red rounded rectangle, with white question, a white bullet before answer, and minus icon on right.
- Other rows collapsed: black text, plus on right, very thin pale red/pink rules below.
- Static expanded/collapsed visual states are confirmed; exact prototype interaction wiring is not.
- Ask Us callout centered below the list, with generous space afterward.

## 6. Ask Us

- Prompt, `221:719`: `Have A Question ??`
- Button, `221:721`: `Ask Us`
- Small red prompt above a black pill with white text.
- No destination was exposed; existing project email can be used during implementation as an explicit implementation choice.

## 7. Footer in the reference

Heading, `221:733`:

> Let’s make something quiet but unforgettable

Email, `221:735`: `neuvohaus@gmail.com`

### Visual organization

- White footer continuation, with rounded bottom corners.
- Large stacked headline at left. `but unforgettable` is red; preceding words black.
- Small email beneath.
- Three small link columns toward upper right.
- Column 1: Home, About Us, Work’s, Pricing.
- Column 2: Blog, Event’s, Contact.
- Column 3: Instagram, Linkedin, Twitter, Youtube.
- Preserve the user-requested Our Story navigation rename in implementation even though the Figma footer still says About Us.

Source layer misspellings: `Instagarm` (`221:739`), `Tiwtter` (`221:745`). Other link nodes: Home `221:737`, Blog `221:738`, About Us `221:740`, Event’s `221:741`, Linkedin `221:742`, Work’s `221:743`, Contact `221:744`, Pricing `221:746`, Youtube `221:747`.

A separate dark-blue NEUVO HAUS / Creative Studio / Est 2025 artwork is positioned below the white page on the canvas. It is outside the expanded `our story` and `About Us 0.2` groups, so its inclusion in the finished page is not confirmed.

## Standalone mission and values notes

These sit to the right of the journey area, outside the page frame.

Title, `221:749`: `Our Misson` (source spelling).

Body, `221:748`:

> Our mission is to turn complex business problems into clear, meaningful and lasting brands and digital experiences through strategy, creative thinking and technology.

Title, `221:750`: `Our Values`.

Body, `221:751`:

> At Neuvo Haus, we value purpose, clarity, craftsmanship, and longevity. We create work that solves real problems, avoids unnecessary complexity, and is built to remain relevant beyond trends.

## Remaining access limits

- Exact font family, font sizes, auto-layout spacing, gradient stops, image transforms, and most numeric styles could not be read from an authenticated inspect panel. Visual descriptions here are observations, not extracted numeric tokens.
- Image fills are identifiable by node ID but their binary files have not been exported.
- Guest image inventory previously returned zero downloadable images because artwork renders inside the Figma canvas.
- Four FAQ answers, founder social URLs, and timeline interaction/content states remain unconfirmed.
- Only a desktop composition was inspected. Mobile/tablet rules are not established by this extraction.
- Website implementation files and hero were left unchanged during this scrape.
