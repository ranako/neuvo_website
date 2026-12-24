import { webLink } from './external-links'

export const memberSocialPlatforms = {
 GitHub: 'github.com',
 Behance: 'behance.net',
 LinkedIn: 'linkedin.com',
} as const

export type MemberSocialPlatform = keyof typeof memberSocialPlatforms
export type MemberProfiles = Partial<Record<MemberSocialPlatform, string>>
export const memberProfileFields = ['LinkedIn', 'Behance', 'GitHub'] as const

export function matchesMemberSocial(url: string, platform: MemberSocialPlatform) {
 return webLink(url, memberSocialPlatforms[platform])
}
export function memberProfileUrl(member: { profiles?: MemberProfiles; socials?: { url: string }[]; link: string }, platform: MemberSocialPlatform) {
 return member.profiles?.[platform] ?? [...(member.socials ?? []).map(social => social.url), member.link]
  .find(url => matchesMemberSocial(url, platform)) ?? ''
}
