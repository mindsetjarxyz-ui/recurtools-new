import { OG_SIZE, renderOgImage } from '@/lib/og'

export const alt = 'RecurTools – Free tools for everyday tasks'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return renderOgImage({ title: 'Free tools for everyday tasks', eyebrow: 'Video · Image · PDF · Text' })
}
