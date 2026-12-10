'use client'

/**
 * Atmosphere behind the System field.
 *
 * Just a white ground and a trace of red warmth, so a page of hairlines does
 * not read as an empty sheet.
 *
 * There is deliberately no seam gradient. An earlier pass faded the dark Works
 * section above into this one across the section's top padding; it was removed
 * on request, so the two sections meet as a hard edge — Works' `#080706`
 * straight into white. The section's top padding is kept so the badge is not
 * crowded against that edge.
 *
 * Everything here is a gradient: no `filter: blur()`, no animated layers, no
 * particles. Gradients are painted once and cost nothing per frame, which
 * matters because the field above them runs ~40 transitions on entry.
 */
export function SystemBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Ground */}
      <div className="absolute inset-0 bg-[var(--neuvo-paper)]" />

      {/* Two very faint red sources, well under the rings in contrast. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(48% 40% at 26% 46%, rgba(148,115,73,0.045), transparent 72%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(44% 36% at 78% 66%, rgba(148,115,73,0.035), transparent 70%)',
        }}
      />
    </div>
  )
}

export default SystemBackground
