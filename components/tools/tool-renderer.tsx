'use client'

import dynamic from 'next/dynamic'
import { Loader2 } from 'lucide-react'

function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-64 items-center justify-center gap-2 rounded-xl border border-border bg-card text-sm text-muted-foreground"
    >
      <Loader2 aria-hidden="true" className="size-4 animate-spin text-primary" />
      Loading tool…
    </div>
  )
}


const TOOLS = {
  'blur-part-of-video-online': dynamic(() => import('./video-blur-tool').then((m) => m.VideoBlurTool), { ssr: false, loading: Loading }),
  'video-to-gif-converter-online': dynamic(() => import('./video-to-gif-tool').then((m) => m.VideoToGifTool), { ssr: false, loading: Loading }),
  'blur-part-of-image-online': dynamic(() => import('./image-blur-tool').then((m) => m.ImageBlurTool), { ssr: false, loading: Loading }),
  'image-converter-jpg-png-webp-online': dynamic(
    () => import('./image-converter-tool').then((m) => m.ImageConverterTool),
    { ssr: false, loading: Loading },
  ),
  'compress-image-to-kb-online': dynamic(() => import('./image-compress-tool').then((m) => m.ImageCompressTool), { ssr: false, loading: Loading }),
  'image-to-pdf-converter-online': dynamic(() => import('./image-to-pdf-tool').then((m) => m.ImageToPdfTool), { ssr: false, loading: Loading }),
  'pdf-to-image-converter-online': dynamic(() => import('./pdf-to-image-tool').then((m) => m.PdfToImageTool), { ssr: false, loading: Loading }),
  'text-to-file-converter-online': dynamic(() => import('./text-to-file-tool').then((m) => m.TextToFileTool), { ssr: false, loading: Loading }),
  'qr-code-maker-online': dynamic(() => import('./qr-maker-tool').then((m) => m.QrMakerTool), { ssr: false, loading: Loading }),
} as const

export function ToolRenderer({ slug }: { slug: string }) {
  const Tool = TOOLS[slug as keyof typeof TOOLS]
  if (!Tool) return null
  return <Tool />
}
