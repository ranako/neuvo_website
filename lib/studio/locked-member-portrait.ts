export const lockedMemberId = 'founder-shivam'
export const lockedMemberPortrait = '/images/story/rana-shivam-raj-official.png'
export const lockedMemberPosition = 6
export const lockedMemberPhotoError = 'Rana Shivam Raj’s official portrait is locked.'

/** Recognize the photo fields from both the collection and the old page editor. */
export function isLockedMemberPhotoField(id: string) {
  return /^(?:founder-shivamphoto:src|959e52b73360:(?:Rana Shivam Raj|Rajesh Sah):src)(?::|$)/.test(id)
}
