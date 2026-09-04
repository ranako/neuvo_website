# NEUVO — Claude Code Skill Installation Plan

Date: 2026-08-31
Scope: Claude Code skills/plugins only. No website code changes.

## Step 1 — Audit of current installation

| Location | Contents |
|---|---|
| `~/.claude/skills/` | Symlinks to ARP work skills (`arp-platform`, `clean-code`, `e2e-testing`, `integration-testing`, `js-payment-security`, `poeaa`, `review-arp`, `temporal-workflows`, `unit-testing`) + `playwright-real-browser` |
| `~/.claude/plugins/installed_plugins.json` | `figma@claude-plugins-official` v2.2.96 only |
| `~/.claude/plugins/known_marketplaces.json` | `claude-plugins-official` only |
| `~/.claude/settings.json` | `enabledPlugins: { figma@claude-plugins-official: true }` |
| `C:\dev\neuvo\.claude\` | `settings.local.json` (Figma MCP permissions). **No** `.claude/skills/`, no project plugins |

Conclusion: **none** of the six requested design/animation skill sources are installed, globally or per-project. No duplicates exist against the current stack (ARP skills are backend/testing; Figma plugin is design-to-code tooling and complements, not duplicates, these).

## Step 2 — Repository audit

| Repository | Claude Code support | Install method | Skills found |
|---|---|---|---|
| emilkowalski/skills | Yes (plain skills repo, no marketplace.json) | Copy selected skill dirs into `~/.claude/skills/` | animate, animate-expo, animation-vocabulary, apple-design, ask-sonner, emil-design-eng, find-animation-opportunities, improve-animations, pick-ui-library, prototype, review-animations, write-swift |
| ConardLi/garden-skills | Yes — `.claude-plugin/marketplace.json` | `claude plugin marketplace add` + install **web-design-skills** only | presentation-skills, **web-design-skills**, knowledge-base-skills, image-generation-skills, beautiful-article-skills |
| elayadesign/ai-design-skills | Yes (plain skills repo) | Copy skill dir | landing-page-design (single skill) |
| MengTo/Skills | Yes (plain repo, `agent-skills/<category>/<skill>`) | Copy selected skill dirs | 90 web-design + game-development, media, ui, codex categories |
| jakubkrehel/skills | Yes — marketplace, **one** plugin `interfaces` covering all 11 skills | Marketplace install (all-or-nothing) | better-accessibility, better-colors, better-interface, better-layout, better-typography, better-ui, better-writing, break, explain-interface, interface-review, variant — **all six requested exist** |
| Owl-Listener/designer-skills | Yes — marketplace, one plugin per collection | Marketplace add + install 4 collections only | design-research, design-systems, ux-strategy, ui-design, interaction-design, prototyping-testing, design-ops, designer-toolkit, visual-critique (+ remote pgm/leadership/ai/inclusive collections) |

Note: Tastemaker == emilkowalski/skills. Not installed separately.

## Step 3 — Action table

| Repository | Skill / plugin | Status | Action | Reason |
|---|---|---|---|---|
| Emil Kowalski | animate | Missing | INSTALL | Core animation engineering |
| Emil Kowalski | animation-vocabulary | Missing | INSTALL | Shared motion language |
| Emil Kowalski | find-animation-opportunities | Missing | INSTALL | Micro-interaction discovery |
| Emil Kowalski | improve-animations | Missing | INSTALL | Motion polish |
| Emil Kowalski | review-animations | Missing | INSTALL | Motion QA |
| Emil Kowalski | emil-design-eng | Missing | INSTALL | Design-engineering craft / interface polish |
| Emil Kowalski | prototype | Missing | INSTALL | Fast interaction prototyping |
| Emil Kowalski | animate-expo, write-swift, ask-sonner, pick-ui-library, apple-design | Missing | SKIP | React Native/Swift/toast-library specific; stack already decided; `apple-design` imposes a visual language that could conflict with the Figma design |
| Garden | web-design-skills (web-design-engineer) | Missing | INSTALL (marketplace) | Web design engineering / visual fidelity — exactly the requested skill |
| Garden | presentation, knowledge-base, image-generation, beautiful-article | Missing | SKIP | Unrelated to Neuvo |
| Elaya | landing-page-design | Missing | INSTALL | Landing page / marketing site design, hierarchy, typography, spacing |
| Meng To | web-design: animation-on-scroll, animation-systems, gsap, gsap-scrolltrigger-storytelling, cinematic-gsap-lenis-motion-system, scroll-progress-timeline, scroll-scrubbed-visual-sequence, staggered-word-reveal, masked-reveal, progressive-blur, beautiful-shadows, marquee-loop, threejs, build-threejs-scroll-worlds, webgl-3d-object, tailwindcss, landing-page, build-awwwards-quality-sites | Missing | INSTALL | Direct match to Neuvo's Three.js / R3F / GSAP / Lenis / scroll-driven / WebGL / Tailwind stack |
| Meng To | ui/no-ai-design-slop, ui/audit-ai-design-slop | Missing | INSTALL | Interface quality guardrails |
| Meng To | codex/optimize-web-animations, codex/performance-profiling | Missing | INSTALL | Performance optimization requirement |
| Meng To | 70+ visual-theme skills (dark-blue-contrasting-clean, solar-duotone-bold, …), all game-development, media, x/writing, codex publishing skills | Missing | SKIP | Theme skills prescribe a visual identity that would compete with the Figma design; the rest is unrelated |
| Jakub Krehel | interfaces plugin → better-interface, better-ui, better-typography, better-layout, better-colors, better-accessibility | Missing | INSTALL (marketplace) | All six requested skills exist and ship in one plugin |
| Jakub Krehel | better-writing, break, explain-interface, interface-review, variant | Missing | INSTALL (unavoidable) | Bundled in the same single plugin; all interface-adjacent, loaded only on demand. Repo has no per-skill install path |
| Designer Skills | ui-design | Missing | INSTALL | UI design collection |
| Designer Skills | interaction-design | Missing | INSTALL | Interaction design / micro-interactions |
| Designer Skills | design-systems | Missing | INSTALL | Design system + accessibility standards + motion system |
| Designer Skills | visual-critique | Missing | INSTALL | Visual critique / `/critique-screen` |
| Designer Skills | design-research, ux-strategy, prototyping-testing, design-ops, designer-toolkit, and all remote pgm / leadership / ai / inclusive collections | Missing | SKIP | Business, research, product and org skills — out of scope |
| Figma (official) | figma@claude-plugins-official | Installed | KEEP | Figma is the source of truth for Neuvo's design |
| ARP + testing skills | arp-platform, clean-code, testing suite, poeaa, js-payment-security, review-arp, temporal-workflows | Installed | KEEP | Unrelated to this task; no conflict |

Duplicate/overlap notes (all kept, no removals — they operate at different altitudes):
- Motion: Emil (engineering) vs Meng To (recipes) vs Designer Skills `animation-principles`/`motion-system` (theory).
- Accessibility: Jakub `better-accessibility` (implementation) vs Designer Skills `accessibility-audit` (audit).
- Landing pages: Elaya `landing-page-design` (design) vs Meng To `landing-page` (implementation) vs Garden `web-design-engineer` (engineering).

## Step 8 — Design priority (recorded)

1. Explicit user instructions → 2. Figma design → 3. Section reference websites → 4. Neuvo design system → 5. these specialist skills → 6. general Claude judgment.
**No installed skill may override the Figma design.**

## Step 5 — Verification (executed 2026-08-31)

Marketplaces registered (`claude plugin marketplace list`): claude-plugins-official, garden-skills, interfaces, designer-skills.

Plugins installed and **enabled** (scope: user) — `claude plugin list`:
`web-design-skills@garden-skills`, `interfaces@interfaces` (v1.6.3), `ui-design@designer-skills`, `interaction-design@designer-skills`, `design-systems@designer-skills`, `visual-critique@designer-skills`, plus pre-existing `figma@claude-plugins-official`.

Copied skills in `~/.claude/skills/` — 30 new dirs, each with a valid `SKILL.md` (`name:` + `description:` present), no leftover `.git`, **zero duplicate skill names**. Meng To skills are namespaced `mengto-*` to avoid collisions with `gsap`, `threejs`, `tailwindcss`, `landing-page`, `animation-systems`.

Discovery confirmed: the 30 file-based skills are already listed as invocable in this session. Plugin-provided skills register on the next Claude Code session start (plugin skills load at startup).

Errors: none.
