export const projectLinkFields = [
 { key: 'github', label: 'GitHub repository', button: 'View code on GitHub', domain: 'github.com' },
 { key: 'behance', label: 'Behance project', button: 'Read on Behance', domain: 'behance.net' },
 { key: 'website', label: 'Live project website', button: 'Visit website', domain: undefined },
] as const

export type ProjectLinks = Partial<Record<(typeof projectLinkFields)[number]['key'], string>>

export function webLink(value: unknown, ...domains: string[]) {
 if (typeof value !== 'string' || value.length > 2048 || !/^https?:\/\/[^\s\\]+$/i.test(value)) return false
 try {
  const url = new URL(value)
  return !url.username && !url.password && (!domains.length || domains.some(domain =>
   (url.hostname === domain || url.hostname.endsWith('.' + domain)) && url.pathname.length > 1))
 } catch {
  return false
 }
}
