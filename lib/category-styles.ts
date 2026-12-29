import type { CategoryId } from '@/lib/tools'

export const CATEGORY_STYLES: Record<
  CategoryId,
  { text: string; soft: string; solid: string; border: string; ring: string }
> = {
  video: {
    text: 'text-cat-video',
    soft: 'bg-cat-video-soft',
    solid: 'bg-cat-video',
    border: 'border-cat-video/25',
    ring: 'hover:border-cat-video/50 focus-visible:ring-cat-video/40',
  },
  image: {
    text: 'text-cat-image',
    soft: 'bg-cat-image-soft',
    solid: 'bg-cat-image',
    border: 'border-cat-image/25',
    ring: 'hover:border-cat-image/50 focus-visible:ring-cat-image/40',
  },
  pdf: {
    text: 'text-cat-pdf',
    soft: 'bg-cat-pdf-soft',
    solid: 'bg-cat-pdf',
    border: 'border-cat-pdf/25',
    ring: 'hover:border-cat-pdf/50 focus-visible:ring-cat-pdf/40',
  },
  text: {
    text: 'text-cat-text',
    soft: 'bg-cat-text-soft',
    solid: 'bg-cat-text',
    border: 'border-cat-text/25',
    ring: 'hover:border-cat-text/50 focus-visible:ring-cat-text/40',
  },
}
