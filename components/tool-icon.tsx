import {
  FileImage,
  FileText,
  Film,
  Images,
  type LucideIcon,
  Minimize2,
  QrCode,
  ScanEye,
  SquareDashed,
  Repeat,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { CATEGORY_STYLES } from '@/lib/category-styles'
import type { CategoryId } from '@/lib/tools'

const ICONS: Record<string, LucideIcon> = {
  'blur-part-of-video-online': ScanEye,
  'video-to-gif-converter-online': Film,
  'blur-part-of-image-online': SquareDashed,
  'image-converter-jpg-png-webp-online': Repeat,
  'compress-image-to-kb-online': Minimize2,
  'image-to-pdf-converter-online': Images,
  'pdf-to-image-converter-online': FileImage,
  'text-to-file-converter-online': FileText,
  'qr-code-maker-online': QrCode,
}

export function ToolIcon({
  slug,
  category,
  size = 'md',
  className,
}: {
  slug: string
  category: CategoryId
  size?: 'md' | 'lg'
  className?: string
}) {
  const Icon = ICONS[slug] ?? FileText
  const styles = CATEGORY_STYLES[category]
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-lg',
        styles.soft,
        styles.text,
        size === 'lg' ? 'size-12' : 'size-10',
        className,
      )}
    >
      <Icon className={size === 'lg' ? 'size-6' : 'size-5'} strokeWidth={1.75} />
    </span>
  )
}
