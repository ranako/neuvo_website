import { FOOTER_EMAIL, FOOTER_SOCIALS } from '../footer'
import { webLink } from './external-links'

export const contactLinkSource = 'components/contact/ContactSocials.tsx'
const [instagram, linkedin] = FOOTER_SOCIALS

export const studioSocials = [
 { id: 'studio-social-instagram', label: 'Instagram', defaultUrl: instagram.href, domains: ['instagram.com'], legacy: ['bb83df2b89b6', '31e804f24017:Instagram', '949335e6054b:Instagram'] },
 { id: 'studio-social-linkedin', label: 'LinkedIn', defaultUrl: linkedin.href, domains: ['linkedin.com'], legacy: ['cd9a34e13d9e', 'd1b083fc23a1', '31e804f24017:Linked In', '949335e6054b:Linked In'] },
 { id: 'contact-social-x-url', label: 'Twitter', defaultUrl: '', domains: ['x.com', 'twitter.com'], legacy: [] },
] as const

export const studioEmailKey = 'studio-contact-email'
export const studioBookingKey = 'studio-booking-calendar'
export const studioDiscordKey = 'studio-discord-invite'
const defaultDiscordInvite = 'https://discord.gg/7CSVdaY9xW'

export function studioDiscordInvite(value = '') {
 return webLink(value, 'discord.gg', 'discord.com') ? value : defaultDiscordInvite
}

export function socialProfile(links: Record<string,string>, platform: (typeof studioSocials)[number]) {
 const url = links[platform.id]?.trim()
 return url !== undefined ? (webLink(url, ...platform.domains) ? url : '') : platform.defaultUrl
}

export function studioEmail(links: Record<string,string>) {
 const value = links[studioEmailKey]?.slice(7).trim()
 return value && /^mailto:/i.test(links[studioEmailKey]) && /^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(value) ? value : FOOTER_EMAIL
}

export function calendarEventPath(value: string) {
 const path = value.trim().replace(/^https:\/\/(?:app\.)?cal\.com\//i,'').replace(/^\/+|\/+$/g,'')
 return /^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)+$/.test(path) ? path : ''
}
