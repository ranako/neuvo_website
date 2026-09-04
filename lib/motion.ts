/**
 * Shared motion curves.
 *
 * These mirror the CSS custom properties in app/globals.css so JS-driven
 * (Motion) and CSS-driven animation stay on the same curves.
 */

/** Strong ease-out — entrances and exits. `--ease-out` */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/** Strong ease-in-out — movement on screen. `--ease-in-out` */
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const

/** iOS-like drawer curve — panels entering or leaving the viewport. `--ease-drawer` */
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const
