'use client'

import Image from 'next/image'
import { ArrowUpRight, X } from 'lucide-react'
import { FaBehance, FaGithub, FaGlobe, FaInstagram, FaLinkedinIn } from 'react-icons/fa6'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSiteMembers, useSiteValue } from '@/components/studio/SiteContent'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { type Member } from '@/lib/studio/collections'
import { contentKey } from '@/lib/studio/schema'
import { matchesMemberSocial, memberProfileFields, memberProfileUrl } from '@/lib/studio/member-socials'
import { webLink } from '@/lib/studio/external-links'
import { lockedMemberId } from '@/lib/studio/locked-member-portrait'
import './story-lineup.css'

const socialIcons = { GitHub: FaGithub, Behance: FaBehance, LinkedIn: FaLinkedinIn, Instagram: FaInstagram }

function PortraitName({ name }: { name: string }) {
  const shivamName = /^(Rana\s+)(Shivam)(\s+Raj)$/i.exec(name.trim())
  if (shivamName) return <>{shivamName[1]}<strong>{shivamName[2]}</strong>{shivamName[3]}</>
  const [first, ...rest] = name.trim().split(/\s+/)
  return <><strong>{first}</strong>{rest.length > 0 && <em> {rest.join(' ')}</em>}</>
}

// Older studio uploads can be portraits centred on a transparent landscape canvas.
// Measure the visible centre strip once, leaving regular crops and source files alone.
function fitLegacyPortrait(image: HTMLImageElement) {
  image.style.removeProperty('scale')
  if (image.naturalWidth !== 2400 || image.naturalHeight !== 1600) return
  const canvas = document.createElement('canvas')
  canvas.width = 240
  canvas.height = 1
  const context = canvas.getContext('2d')
  if (!context) return
  context.drawImage(image, 0, Math.floor(image.naturalHeight / 2), image.naturalWidth, 1, 0, 0, canvas.width, 1)
  let pixels
  try {
    pixels = context.getImageData(0, 0, canvas.width, 1).data
  } catch {
    // A third-party image host may allow display only. Keep the regular cover crop.
    return
  }
  const center = canvas.width / 2
  const radius = center * .8 * image.naturalHeight / image.naturalWidth
  let visible = 0
  while (visible < radius && pixels[(center + visible) * 4 + 3] && pixels[(center - visible - 1) * 4 + 3]) visible++
  if (visible > radius * .6 && visible < radius) image.style.scale = String(radius / (visible - 1))
}

function LineupProfile({ person }: { person: Member }) {
  const { id, name, image, role, bio, link } = person
  const dialog = useRef<HTMLDialogElement>(null)
  const [dismissed, setDismissed] = useState(false)
  const profiles = memberProfileFields.flatMap(platform => {
    const url = memberProfileUrl(person, platform)
    return matchesMemberSocial(url, platform) ? [{ label: platform, url, Icon: socialIcons[platform] }] : []
  })
  const portraitLinks = profiles.filter(({ label }) => label !== 'Instagram')
  const otherLinks = [...(person.socials ?? []), { label: 'Profile', url: link }]
    .filter(item => item.label.trim() && webLink(item.url) && !memberProfileFields.some(platform => matchesMemberSocial(item.url, platform)))
  const links = [...profiles, ...otherLinks.map(item => ({ ...item, Icon: FaGlobe }))]
  const hasDetails = !!(role || bio || links.length)
  const unoptimized = id === lockedMemberId || image.startsWith('/api/studio/media/') || !image.startsWith('/')
  const studioImage = image.startsWith('/api/studio/media/')
  const [firstName, ...lastNames] = name.trim().split(/\s+/)
  const initials = firstName.slice(0, 1) + (lastNames.at(-1)?.slice(0, 1) ?? '')
  const portrait = <>
    {image && <Image key={image} src={image} alt="" fill sizes="(max-width: 700px) 73vw, (max-aspect-ratio: 4/5) 73vw, 37vw"
      crossOrigin={studioImage ? 'anonymous' : undefined}
      onLoad={studioImage ? event => fitLegacyPortrait(event.currentTarget) : undefined}
      unoptimized={unoptimized} />}
    <span className="lineup-profile__name"><PortraitName name={name} /></span>
  </>

  return (
    <li id={`story-member-${id}`} className="lineup-profile">
      <figure className="lineup-profile__portrait" data-dismissed={dismissed || undefined}
        onPointerMove={event => {
          if (dismissed && event.pointerType !== 'touch' && !dialog.current?.open) setDismissed(false)
        }}
        onBlur={event => {
          if (!dialog.current?.open && !event.currentTarget.contains(event.relatedTarget)) setDismissed(false)
        }}>
        {hasDetails ? (
          <button className="lineup-profile__trigger" aria-haspopup="dialog" aria-describedby={role ? `lineup-role-${id}` : undefined} type="button" onClick={() => {
            dialog.current?.showModal()
            setDismissed(true)
          }}>
            {portrait}
          </button>
        ) : portrait}
        <div className="lineup-profile__overlay">
          {role && <p className="lineup-profile__role" id={`lineup-role-${id}`}>{role}</p>}
          {portraitLinks.length > 0 && <ul className="lineup-profile__socials" aria-label={`${name}’s social profiles`}>
            {portraitLinks.map(({ label, url, Icon }) => (
              <li key={label}>
                <a href={url} aria-label={`${name} on ${label}`} title={label} target="_blank" rel="noopener noreferrer">
                  <Icon size={22} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>}
        </div>
      </figure>
      {hasDetails && (
        <dialog ref={dialog} className="lineup-detail" data-lenis-prevent=""
          aria-labelledby={`lineup-name-${id}`}
          onClose={() => setDismissed(true)}
          onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
          <form method="dialog" className="lineup-detail__close">
            <button type="submit" aria-label="Close profile" autoFocus><X size={19} aria-hidden="true" /></button>
          </form>
          <div className="lineup-detail__layout">
            <div className="lineup-detail__photo" aria-hidden="true">
              {image
                ? <Image src={image} alt="" fill sizes="(max-width: 720px) 90vw, 360px"
                    crossOrigin={studioImage ? 'anonymous' : undefined}
                    onLoad={studioImage ? event => fitLegacyPortrait(event.currentTarget) : undefined}
                    unoptimized={unoptimized} />
                : <span>{initials}</span>}
            </div>
            <div className="lineup-detail__body">
              <header className="lineup-detail__heading">
                {role && <p className="lineup-detail__role">{role}</p>}
                <h3 id={`lineup-name-${id}`}>{name}</h3>
              </header>
              {bio && <p className="lineup-detail__bio">{bio}</p>}
              {links.length > 0 && <ul className="lineup-detail__links" aria-label="Profile links">
                {links.map(({ label, url, Icon }, index) => (
                  <li key={index}>
                    <a href={url} aria-label={`${name} on ${label}`} target="_blank" rel="noopener noreferrer">
                      <Icon size={18} aria-hidden="true" />
                      <span>{label}</span>
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>}
            </div>
          </div>
        </dialog>
      )}
    </li>
  )
}

export function StoryLineup() {
  const root = useRef<HTMLElement>(null)
  const { members, previewDraftReady } = useSiteMembers()
  const people = members.filter(person => person.id !== lockedMemberId && !person.archived && person.name.trim())
  const protectedMember = members.find(person => person.id === lockedMemberId)
  if (protectedMember) {
    const kenilIndex = people.findIndex(person => person.id === 'founder-kenil')
    people.splice(kenilIndex >= 0 ? kenilIndex + 1 : 2, 0, protectedMember)
  }
  const title = useSiteValue('story-lineup-title', 'Our Lineup', 'components/story/StoryLineup.tsx')
  const didLocate = useRef(false)

  useLayoutEffect(() => {
    const section = root.current
    if (!section) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      // Measure the static 4:5 slots. Scaling their children never changes scroll distance.
      for (const slot of section.querySelectorAll<HTMLElement>('.lineup-profile')) {
        const portrait = slot.querySelector('.lineup-profile__portrait')
        if (!portrait) continue
        const compact = () => slot.offsetWidth > window.innerWidth * .45
        gsap.fromTo(portrait,
          { scale: () => compact() ? .9 : .75 },
          { scale: 1, ease: 'none', scrollTrigger: {
            trigger: slot, start: 'top bottom', scrub: true, invalidateOnRefresh: true,
            end: () => slot.offsetWidth < window.innerWidth * .3 ? 'bottom -' + slot.offsetHeight : 'bottom top',
          } })
      }
    }, section)
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    })
    observer.observe(section)
    return () => { observer.disconnect(); cancelAnimationFrame(frame); media.revert() }
  }, [members])

  useEffect(() => {
    if (didLocate.current || !previewDraftReady || window.parent === window) return
    const query = new URLSearchParams(location.search)
    const member = query.get('previewMember')
    if (!query.has('studio-preview') || !member) return
    const target = document.getElementById(`story-member-${member}`)
    if (!target) return
    didLocate.current = true
    const y = target.getBoundingClientRect().top + window.scrollY - Math.max(64, (innerHeight - target.offsetHeight) / 2)
    window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target', { detail: y }))
    window.scrollTo({ top: y, behavior: 'instant' })
  }, [members, previewDraftReady])

  if (!people.length) return null
  return (
    <section id="story-team" ref={root} className="story-lineup" aria-labelledby="story-lineup-title">
      <div className="story-lineup__backdrop">
        <div className="story-lineup__imprint" aria-hidden="true" />
        <h2 id="story-lineup-title" data-studio-id={contentKey('story-lineup-title', 'Our Lineup')} data-studio-kind="text"
          style={title.length > 10 ? {fontSize: `min(16vw, ${160 / title.length}vw)`, width: '85%'} : undefined}>{title}</h2>
      </div>
      <ol className="story-lineup__portraits">
        {people.map(person => <LineupProfile key={person.id} person={person} />)}
      </ol>
    </section>
  )
}
