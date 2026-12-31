/**
 * Resolves once the browser is idle AND the visitor has paused scrolling.
 *
 * Heavy one-off setup (decoding a 3D model, uploading its textures) cannot be
 * made free, only moved. Run between gestures it is invisible; run during a
 * scroll it is a dropped frame. `urgent` lets a caller skip the wait when the
 * work is about to be needed on screen — it then still yields one task, so
 * consecutive steps never fuse into a single long frame.
 */
let lastScroll = 0
let tracking = false

function trackScroll() {
  if (tracking || typeof window === 'undefined') return
  tracking = true
  window.addEventListener('scroll', () => { lastScroll = performance.now() }, { passive: true })
}

export function whenCalm(signal?: AbortSignal, urgent?: () => boolean, quietMs = 180): Promise<void> {
  trackScroll()
  return new Promise(resolve => {
    const check = () => {
      if (signal?.aborted) return resolve()
      if (urgent?.()) return void setTimeout(resolve, 0)
      const wait = lastScroll + quietMs - performance.now()
      if (wait > 0) return void setTimeout(check, wait)
      if (typeof window.requestIdleCallback !== 'function') return void setTimeout(resolve, 32)
      window.requestIdleCallback(() => {
        // A scroll may have started while this callback was queued.
        if (urgent?.() || performance.now() - lastScroll >= quietMs) resolve()
        else check()
      }, { timeout: 1000 })
    }
    check()
  })
}
