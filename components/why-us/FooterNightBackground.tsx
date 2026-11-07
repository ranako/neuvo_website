"use client"

import { useEffect, useRef, useState } from "react"
import { clamp, prefersReducedMotion } from "./hooks"


const IMG_W = 2048
const IMG_H = 1542
const LAMP = { x: 0.504, y: 0.578 } // lantern centre, as fractions of the artwork
const SWAY_TOP = 860 // grass starts moving below this row of the artwork
const STRIP = 6

type Keys = [number, number][]
const SEQ_ON_FROM_ON: Keys = [[0, 1], [130, 0.72], [300, 0.5], [352, 0.04], [700, 0], [728, 1.6], [776, 0.7], [830, 1.5], [900, 1.25], [1700, 1.2]]
const SEQ_ON_FROM_OFF: Keys = [[0, 0], [200, 0], [230, 0.9], [270, 0.05], [330, 0], [360, 1.6], [420, 0.8], [470, 1.5], [560, 1.25], [1400, 1.2]]
const SEQ_OFF: Keys = [[0, 1.2], [150, 0.65], [310, 0.4], [360, 0]]

const sample = (keys: Keys, t: number) => {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1]
      const [t1, v1] = keys[i]
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)
    }
  }
  return keys[keys.length - 1][1]
}

const rand = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1

/** Twinkling stars that drift slowly across the sky (positions in artwork pixels). */
const stars = Array.from({ length: 46 }, (_, i) => ({
  x: rand(i, 1) * IMG_W,
  y: 20 + rand(i, 2) * 700,
  size: rand(i, 3) > 0.85 ? 6 : 4,
  speed: 3 + rand(i, 4) * 5, // artwork px per second
  phase: rand(i, 5) * 6.28,
}))

/** Soft pixel clouds, each drifting at its own speed for a layered, moving sky. */
const CLOUD_CELL = 16
const makeCloud = (seed: number) => {
  const cols = 14 + Math.floor(rand(seed, 7) * 12)
  const rows = 3 + Math.floor(rand(seed, 8) * 2)
  const c = document.createElement("canvas")
  c.width = cols * CLOUD_CELL
  c.height = rows * CLOUD_CELL
  const ctx = c.getContext("2d")!
  for (let r = 0; r < rows; r++) {
    const inset = Math.floor((r === 0 ? 0.32 : r === rows - 1 ? 0.2 : 0.04) * cols * (0.6 + rand(seed + r, 9)))
    for (let x = inset; x < cols - inset; x++) {
      ctx.fillStyle = r === 0 ? "rgba(90,118,175,0.55)" : "rgba(60,84,135,0.5)"
      ctx.fillRect(x * CLOUD_CELL, r * CLOUD_CELL, CLOUD_CELL, CLOUD_CELL)
    }
  }
  return c
}
const cloudDefs = Array.from({ length: 6 }, (_, i) => ({
  y: 90 + rand(i, 11) * 520,
  x: rand(i, 12) * IMG_W,
  speed: 6 + rand(i, 13) * 12,
  alpha: 0.35 + rand(i, 14) * 0.35,
}))

export function FooterNightBackground() {
  const [lampBox, setLampBox] = useState({ left: 0, top: 0, width: 0, height: 0 })
  const [lampOn, setLampOn] = useState(true)
  const [sceneReady, setSceneReady] = useState(false)
  const toggleRef = useRef<(() => void) | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const visible = useRef(false)
  const lamp = useRef({ value: 1, on: true, keys: null as Keys | null, t0: 0 })
  const sectionEl = useRef<HTMLElement | null>(null)


  // --- scene: pixel-stepped swaying grass, wind and the lamp light ---
  useEffect(() => {
    const cv = canvasRef.current
    const section = sectionEl.current
    if (!cv || !section) return
    let reduce = prefersReducedMotion()
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const lit = new Image()
    const unlit = new Image()
    lit.src = "/why-us/assets/night-lit.webp"
    unlit.src = "/why-us/assets/night-unlit.webp"
    const clouds = cloudDefs.map((d, i) => ({ ...d, sprite: makeCloud(i + 3) }))
    let raf = 0
    let alive = true
    let ready = false
    let litPanorama: HTMLCanvasElement | null = null
    let unlitPanorama: HTMLCanvasElement | null = null

    // Build a non-repeating pixel landscape once per resize. The complete
    // original scene remains centered; sampled sky and varied source-grass patches fill its sides.
    const panorama = (image: HTMLImageElement, w: number, h: number, scale: number, dx: number, dy: number) => {
      const surface = document.createElement('canvas')
      surface.width = Math.ceil(w)
      surface.height = Math.ceil(h)
      const context = surface.getContext('2d')!
      const palette = document.createElement('canvas')
      palette.width = 2
      palette.height = IMG_H
      const sampler = palette.getContext('2d')!
      sampler.drawImage(image, 0, 0, 64, IMG_H, 0, 0, 1, IMG_H)
      sampler.drawImage(image, IMG_W - 64, 0, 64, IMG_H, 1, 0, 1, IMG_H)
      const pixels = sampler.getImageData(0, 0, 2, IMG_H).data
      const color = (row: number, side: number) => {
        const sampleRow = Math.max(0, Math.min(760, row))
        const index = (sampleRow * 2 + side) * 4
        const shade = row > 760 ? Math.pow(1 - clamp((row - 760) / (IMG_H - 760)), .7) : 1
        return `rgb(${Math.round(pixels[index] * shade)},${Math.round(pixels[index + 1] * shade)},${Math.round(pixels[index + 2] * shade)})`
      }
      const cell = Math.max(2, Math.round(8 * scale))
      for (let y = 0; y < h; y += cell) {
        const row = Math.floor((y - dy) / scale)
        const sky = context.createLinearGradient(0, 0, w, 0)
        sky.addColorStop(0, color(row, 0))
        sky.addColorStop(1, color(row, 1))
        context.fillStyle = sky
        context.fillRect(0, y, w, cell)
      }
      // Overlapping source-grass patches retain the actual painted pixel texture.
      // Seeded widths, source regions and heights prevent a repeated tile pattern.
      const addGrass = (start: number, end: number, seed: number) => {
        let x = start - 64 * scale
        let i = seed
        while (x < end) {
          const sourceWidth = 220 + rand(i, 61) * 300
          const sourceX = rand(i, 62) < .5 ? rand(i, 63) * (850 - sourceWidth) : 1220 + rand(i, 64) * (IMG_W - 1220 - sourceWidth)
          const patchWidth = sourceWidth * scale
          const patchHeight = (IMG_H - 730) * scale * (.88 + rand(i, 65) * .22)
          const patch = document.createElement('canvas')
          patch.width = Math.ceil(patchWidth)
          patch.height = Math.ceil(patchHeight)
          const brush = patch.getContext('2d')!
          if (rand(i, 66) > .5) { brush.translate(patch.width, 0); brush.scale(-1, 1) }
          brush.drawImage(unlit, sourceX, 730, sourceWidth, IMG_H - 730, 0, 0, patch.width, patch.height)
          brush.setTransform(1, 0, 0, 1, 0, 0)
          brush.globalCompositeOperation = 'destination-in'
          const fadeX = brush.createLinearGradient(0, 0, patch.width, 0)
          fadeX.addColorStop(0, 'transparent')
          fadeX.addColorStop(.18, '#000')
          fadeX.addColorStop(.82, '#000')
          fadeX.addColorStop(1, 'transparent')
          brush.fillStyle = fadeX
          brush.fillRect(0, 0, patch.width, patch.height)
          const fadeY = brush.createLinearGradient(0, 0, 0, patch.height)
          fadeY.addColorStop(0, 'transparent')
          fadeY.addColorStop(.36, '#000')
          fadeY.addColorStop(1, '#000')
          brush.fillStyle = fadeY
          brush.fillRect(0, 0, patch.width, patch.height)
          context.drawImage(patch, x, h - patch.height)
          x += patchWidth * .64
          i++
        }
      }
      if (dx > 1) {
        context.save()
        context.beginPath()
        context.rect(0, 0, dx + 32, h)
        context.rect(w - dx - 32, 0, dx + 32, h)
        context.clip()
        addGrass(0, dx + 32, 41)
        addGrass(w - dx - 32, w, 193)
        context.restore()
      }
      // Feather only the outer edge pixels, eliminating a rectangular seam.
      const original = document.createElement('canvas')
      original.width = Math.ceil(IMG_W * scale)
      original.height = Math.ceil(IMG_H * scale)
      const originalContext = original.getContext('2d')!
      originalContext.drawImage(image, 0, 0, original.width, original.height)
      originalContext.globalCompositeOperation = 'destination-in'
      const edge = Math.min(.07, 32 / original.width)
      const mask = originalContext.createLinearGradient(0, 0, original.width, 0)
      mask.addColorStop(0, dx > 1 ? 'transparent' : '#000')
      mask.addColorStop(edge, '#000')
      mask.addColorStop(1 - edge, '#000')
      mask.addColorStop(1, dx > 1 ? 'transparent' : '#000')
      originalContext.fillStyle = mask
      originalContext.fillRect(0, 0, original.width, original.height)
      context.drawImage(original, dx, dy)
      return surface
    }

    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting
        if (e.isIntersecting && ready && !raf) raf = requestAnimationFrame(frame)
      },
      { threshold: 0.3 },
    )
    io.observe(section)

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = section.clientWidth
      const h = section.clientHeight
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      // Contain the complete artwork: no sky, grass, or side edges are cropped.
      const scale = Math.min(w / IMG_W, h / IMG_H)
      const dx = (w - IMG_W * scale) / 2
      const dy = h - IMG_H * scale
      if (ready) {
        litPanorama = panorama(lit, w, h, scale, dx, dy)
        unlitPanorama = panorama(unlit, w, h, scale, dx, dy)
      }
      setLampBox({ left: dx + IMG_W * scale * LAMP.x - Math.max(44, IMG_W * scale * .064) / 2, top: Math.max(0, dy + IMG_H * scale * .5), width: Math.max(44, IMG_W * scale * .064), height: IMG_H * scale * .34 })
      return { dpr, w, h, scale, dx, dy }
    }
    let L = layout()
    const toggleLamp = () => {
      if (!ready) return
      const lp = lamp.current
      const on = !lp.on
      lp.keys = on ? (lp.value > .3 ? SEQ_ON_FROM_ON : SEQ_ON_FROM_OFF) : SEQ_OFF.map(([time, value], i) => [time, i === 0 ? lp.value : value] as [number, number])
      lp.on = on
      setLampOn(on)
      lp.t0 = performance.now()
      if (reduce) { lp.value = on ? 1.2 : 0; lp.keys = null; draw(performance.now()) }
    }
    toggleRef.current = toggleLamp
    const host = section.parentElement
    const onSceneClick = (event: MouseEvent) => {
      if ((event.target as Element).closest('a, button')) return
      const box = section.getBoundingClientRect()
      const { dx, dy, scale } = L
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      if (Math.abs(x - (dx + IMG_W * scale * LAMP.x)) <= Math.max(22, IMG_W * scale * .032) && y >= Math.max(0, dy + IMG_H * scale * .5) && y <= dy + IMG_H * scale * .84) toggleLamp()
    }
    host?.addEventListener('click', onSceneClick)
    let resizeFrame = 0
    const onResize = () => {
      if (resizeFrame) return
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        if (L.w === section.clientWidth && L.h === section.clientHeight && L.dpr === dpr) return
        L = layout()
        if (ready) draw(performance.now())
      })
    }
    window.addEventListener("resize", onResize)
    const ro = new ResizeObserver(onResize)
    ro.observe(section)

    const draw = (now: number) => {
      const ctx = cv.getContext("2d")!
      const { dpr, w, scale, dx, dy } = L
      const t = reduce ? 0 : now / 1000
      // lamp intensity
      const lp = lamp.current
      if (lp.keys) {
        const el = now - lp.t0
        lp.value = sample(lp.keys, el)
        if (el >= lp.keys[lp.keys.length - 1][0]) lp.keys = null
      }
      const I = lp.value
      // wind: slow gusts layered on a gentle breeze
      const gust = 0.5 + 0.5 * Math.sin(t * 0.22) * Math.sin(t * 0.55 + 1.7)
      const wl = 0.2 + 0.8 * Math.pow(gust, 1.5)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = true
      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 1
      ctx.fillStyle = '#141c2c'
      ctx.fillRect(0, 0, w, L.h)
      const litA = clamp(I)
      const dest = (sy: number) => dy + sy * scale
      const dw = IMG_W * scale

      // static base (also covers the edges the swaying strips uncover)
      ctx.drawImage(unlitPanorama!, 0, 0, w, L.h)
      ctx.globalAlpha = litA
      ctx.drawImage(litPanorama!, 0, 0, w, L.h)

      // the sky itself moves: drifting stars + slow pixel clouds (above the horizon only)
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, w, dy + 770 * scale)
      ctx.clip()
      const drift = reduce ? 0 : t
      for (const s of stars) {
        const sx = (((s.x / IMG_W * w - drift * s.speed * scale) % w) + w) % w
        const tw = 0.5 + 0.5 * Math.sin(t * 1.6 + s.phase)
        ctx.globalAlpha = 0.25 + 0.7 * (Math.floor(tw * 3) / 3)
        ctx.fillStyle = "#cfe0ff"
        ctx.fillRect(sx, dy + s.y * scale, s.size * scale, s.size * scale)
      }
      for (const c of clouds) {
        const cw = c.sprite.width
        const skyWidth = w / scale
        const cx = (((c.x / IMG_W * skyWidth + drift * c.speed) % (skyWidth + cw)) + skyWidth + cw) % (skyWidth + cw) - cw
        ctx.globalAlpha = c.alpha
        ctx.drawImage(c.sprite, Math.round(cx / 16) * 16 * scale, dy + c.y * scale, cw * scale, c.sprite.height * scale)
      }
      ctx.restore()
      ctx.globalAlpha = 1

      if (!reduce) {
        const tq = Math.floor(t * 16) / 16 // stepped time = pixel-art animation feel
        for (let y = SWAY_TOP; y < IMG_H; y += STRIP) {
          const hgt = clamp((1450 - y) / (1450 - SWAY_TOP))
          const amp = 26 * Math.pow(hgt, 1.3)
          const wave = 0.55 * Math.sin(tq * 2.1 + y * 0.01) + 0.45 * Math.sin(tq * 3.3 + y * 0.021 + 1)
          let off = amp * wave * (0.3 + wl) + wl * 10 * hgt
          off = Math.round(off / 8) * 8 // snap to the artwork's pixel size
          if (off === 0) continue
          const sh = Math.min(STRIP, IMG_H - y)
          // Around the lantern the light halo stays put; only the grass beside it sways.
          const parts: [number, number][] = y < 1000 ? [[0, dx + 900 * scale], [dx + 1160 * scale, w]] : [[0, w]]
          for (const [sx, ex] of parts) {
            const sw = ex - sx
            ctx.globalAlpha = 1
            ctx.drawImage(unlitPanorama!, sx, dest(y), sw, sh * scale, sx + off * scale, dest(y), sw, sh * scale + 0.7)
            ctx.globalAlpha = litA
            ctx.drawImage(litPanorama!, sx, dest(y), sw, sh * scale, sx + off * scale, dest(y), sw, sh * scale + 0.7)
          }
        }
        // keep the lamp itself perfectly still
        const still = (sx: number, sy: number, sw: number, sh: number) => {
          ctx.globalAlpha = 1
          ctx.drawImage(unlit, sx, sy, sw, sh, dx + sx * scale, dest(sy), sw * scale, sh * scale)
          ctx.globalAlpha = litA
          ctx.drawImage(lit, sx, sy, sw, sh, dx + sx * scale, dest(sy), sw * scale, sh * scale)
        }
        still(960, 800, 140, 180)
        still(1005, 980, 50, 330)
      }

      // brighter-than-normal light after the lamp snaps back on
      if (I > 1) {
        ctx.globalCompositeOperation = "lighter"
        ctx.globalAlpha = clamp((I - 1) * 0.55, 0, 0.4)
        ctx.drawImage(lit, dx, dy, dw, IMG_H * scale)
        const cx = dx + dw * LAMP.x
        const cy = dy + IMG_H * scale * LAMP.y
        const r = dw * 0.2
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        grad.addColorStop(0, "rgba(255,200,90,0.9)")
        grad.addColorStop(0.35, "rgba(255,160,50,0.35)")
        grad.addColorStop(1, "rgba(255,140,40,0)")
        ctx.globalAlpha = clamp((I - 1) * 0.9, 0, 0.55)
        ctx.fillStyle = grad
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
      }
      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 1
    }

    let lastDraw = 0
    const frame = (now: number) => {
      raf = 0
      if (!alive || !visible.current || document.hidden) return
      if (now - lastDraw >= 1000 / 30 || reduce) {
        draw(now)
        lastDraw = now
      }
      if (!reduce) raf = requestAnimationFrame(frame)
    }
    const resume = () => {
      cancelAnimationFrame(raf)
      raf = 0
      reduce = motionPreference.matches
      if (reduce && lamp.current.keys) {
        lamp.current.value = lamp.current.on ? 1.2 : 0
        lamp.current.keys = null
      }
      if (!ready || document.hidden) return
      draw(performance.now())
      if (visible.current && !reduce) raf = requestAnimationFrame(frame)
    }
    document.addEventListener('visibilitychange', resume)
    motionPreference.addEventListener('change', resume)

    Promise.all([lit.decode(), unlit.decode()])
      .then(() => {
        if (!alive) return
        ready = true
        setSceneReady(true)
        L = layout()
        draw(performance.now())
        if (visible.current && !raf) raf = requestAnimationFrame(frame)
      }).catch(() => { /* CSS artwork remains available if canvas decoding fails. */ })

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      cancelAnimationFrame(resizeFrame)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', resume)
      motionPreference.removeEventListener('change', resume)
      toggleRef.current = null
      host?.removeEventListener('click', onSceneClick)
      window.removeEventListener("resize", onResize)
    }
  }, [])

  return (
    <div className="footer-night" ref={(el) => { sectionEl.current = el }}>
      <canvas className="footer-night__scene" ref={canvasRef} aria-hidden="true" />
      <button type="button" className="footer-night__lamp" style={lampBox} aria-label="Toggle the street lamp" aria-pressed={lampOn} disabled={!sceneReady} onClick={() => toggleRef.current?.()} />
      <div className="footer-night__fade" aria-hidden="true" />
    </div>
  )
}
