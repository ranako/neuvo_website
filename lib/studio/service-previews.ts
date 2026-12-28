import { SERVICE_NODES } from '@/lib/system'
import type { ContentField } from './content-navigation'
import { contentKey } from './schema'

export const SERVICE_PREVIEW_SECTION = 'Service hover cards'
export const SERVICE_PREVIEW_SOURCE = 'components/system/ServiceCards.tsx'
export const servicePreviewImageIds = { back: 'dbcce9179a58', front: '7e26c55a6721' } as const
export const servicePreviewVideoId = (serviceId: string) => `service-hover-video:${serviceId}`

export const servicePreviewProgrammes = SERVICE_NODES.filter((node) => node.tier === 'core')

type ServicePreviewField = ContentField & {
  serviceId: string
  mediaType: 'image' | 'video'
  hint: string
}

export const servicePreviewFields = servicePreviewProgrammes.flatMap((node): ServicePreviewField[] => {
  if (!node.preview || !node.secondaryPreview) return []
  const base = {
    serviceId: node.id,
    kind: 'asset' as const,
    route: '/',
    source: SERVICE_PREVIEW_SOURCE,
    sectionLabel: SERVICE_PREVIEW_SECTION,
  }
  const back = node.secondaryPreview.src
  const front = node.preview.src
  return [
    { ...base, id: contentKey(`${servicePreviewImageIds.back}:src`, back), label: `${node.label} · Back image`,
      original: back, value: back, mediaType: 'image', hint: 'Recommended size 880 × 660 px (4:3). This image stays behind the front card.' },
    { ...base, id: contentKey(`${servicePreviewImageIds.front}:src`, front), label: `${node.label} · Front image`,
      original: front, value: front, mediaType: 'image', hint: 'Recommended size 880 × 660 px (4:3). Shown while the video loads or when no video is set.' },
    { ...base, id: servicePreviewVideoId(node.id), label: `${node.label} · Front video`,
      original: '', value: '', mediaType: 'video', hint: 'Optional. Use MP4 or WebM, ideally 4:3, up to 30 MB. Loops silently on hover.' },
  ]
})

const previewFieldsById = new Map(servicePreviewFields.map((field) => [field.id, field]))
export const servicePreviewField = (id: string) => previewFieldsById.get(id)
