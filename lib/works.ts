/**
 * Works projects — Figma `Frame 221` (0:350) on the Home Page.
 *
 * `span` and `ratio` carry the bento composition: `ratio` is the image's
 * width/height taken from the Figma card (its inner width over the image
 * height), which is what makes the grid asymmetric at any viewport.
 *
 * Images are the Figma exports. Replace `image` per project as real artwork
 * arrives; nothing else needs to change.
 */
export type Project = {
  slug: string
  title: string
  subtitle: string
  image: string
  githubUrl?: string
  behanceUrl?: string
  liveUrl?: string
  /** Image aspect ratio, width / height, from the Figma card. */
  ratio: number
  /** Whether the card spans the full grid width. */
  wide?: boolean
}

export const PROJECTS: Project[] = [
  {
    slug: 'meridian',
    title: 'Meridian',
    subtitle: 'Meridian Foundry - Identity ,Type',
    image: '/images/works/meridian.png',
    // Figma 0:359 — inner 501.5 / image 611.912
    ratio: 501.5 / 611.912,
  },
  {
    slug: 'olan-25',
    title: 'Olan/25',
    subtitle: 'Meridian Foundry - Identity ,Type',
    image: '/images/works/olan-02.png',
    // Figma 0:363 — inner 513.5 / image 337.4
    ratio: 513.5 / 337.4,
  },
  {
    slug: 'olan-25-editorial',
    title: 'Olan/25',
    subtitle: 'Meridian Foundry - Identity ,Type',
    image: '/images/works/olan-03.png',
    // Figma 0:367 — inner 1071 / image 623.433
    ratio: 1071 / 623.433,
    wide: true,
  },
  {
    slug: 'olan-25-motion',
    title: 'Olan/25',
    subtitle: 'Meridian Foundry - Identity ,Type',
    image: '/images/works/olan-04.png',
    // Figma 0:372 — inner 494 / image 501
    ratio: 494 / 501,
  },
  {
    slug: 'olan-25-print',
    title: 'Olan/25',
    subtitle: 'Meridian Foundry - Identity ,Type',
    image: '/images/works/olan-05.png',
    // Figma 0:376 — inner 481.5 / image 641
    ratio: 481.5 / 641,
  },
]
