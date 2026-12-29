'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, Download, ExternalLink, RotateCcw, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  FileDropzone,
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
  Segmented,
  StatusMessage,
  ToolStep,
} from '@/components/tools/ui'
import { canvasToBlob, createCanvas, downloadBlob, formatBytes, loadImageFromFile } from '@/lib/media'
import { useObjectUrl } from '@/lib/use-object-url'

type PageSize = 'a4' | 'letter' | 'fit'
type Margin = '0' | '18' | '36'
const SIZES: Record<Exclude<PageSize, 'fit'>, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
}

type Item = { id: string; file: File }

export function ImageToPdfTool() {
  const [items, setItems] = useState<Item[]>([])
  const [pageSize, setPageSize] = useState<PageSize>('a4')
  const [margin, setMargin] = useState<Margin>('18')
  const [progress, setProgress] = useState<number | null>(null)
  const [result, setResult] = useState<Blob | null>(null)
  const [error, setError] = useState<string | null>(null)
  const resultUrl = useObjectUrl(result)
  const busy = progress !== null

  const invalidate = () => setResult(null)

  const onFiles = (files: File[]) => {
    setError(null)
    invalidate()
    const images = files.filter((f) => f.type.startsWith('image/'))
    if (images.length < files.length) setError('Some files were skipped because they are not images.')
    setItems((prev) => [...prev, ...images.map((file) => ({ id: crypto.randomUUID(), file }))])
  }

  const move = (index: number, delta: number) => {
    invalidate()
    setItems((prev) => {
      const next = [...prev]
      const target = index + delta
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const create = async () => {
    setError(null)
    setResult(null)
    setProgress(0)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const pdf = await PDFDocument.create()
      const pad = Number(margin)
      for (let i = 0; i < items.length; i++) {
        const { file } = items[i]
        const img = await loadImageFromFile(file)
        let embedded
        if (file.type === 'image/png') {
          embedded = await pdf.embedPng(await file.arrayBuffer())
        } else {
          // Re-encode through canvas so EXIF rotation is applied and any format becomes JPEG.
          const { canvas, ctx } = createCanvas(img.naturalWidth, img.naturalHeight)
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
          ctx.drawImage(img, 0, 0)
          const jpg = await canvasToBlob(canvas, 'image/jpeg', 0.92)
          embedded = await pdf.embedJpg(await jpg.arrayBuffer())
        }
        URL.revokeObjectURL(img.src)

        const landscape = embedded.width > embedded.height
        let [pw, ph] =
          pageSize === 'fit' ? [embedded.width + pad * 2, embedded.height + pad * 2] : SIZES[pageSize]
        if (pageSize !== 'fit' && landscape) [pw, ph] = [ph, pw]
        const page = pdf.addPage([pw, ph])
        const scale = Math.min((pw - pad * 2) / embedded.width, (ph - pad * 2) / embedded.height, pageSize === 'fit' ? 1 : Infinity)
        const w = embedded.width * scale
        const h = embedded.height * scale
        page.drawImage(embedded, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h })
        setProgress((i + 1) / items.length)
      }
      const bytes = await pdf.save()
      setResult(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
    } catch (e) {
      setError((e as Error).message || 'Could not create the PDF. One of the images may be damaged.')
    } finally {
      setProgress(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolStep number={1} title="Add images" description="Each image becomes one page. JPG, PNG, WebP, GIF or AVIF.">
        <FileDropzone
          accept="image/*"
          multiple
          onFiles={onFiles}
          title={items.length ? 'Add more images' : 'Choose images'}
          hint="You can select several files at once"
          compact={items.length > 0}
        />
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
      </ToolStep>

      {items.length > 0 && (
        <ToolStep number={2} title="Order pages and choose layout" description="Use the arrows to change page order.">
          <ol className="grid gap-2 sm:grid-cols-2">
            {items.map((item, index) => (
              <PageRow
                key={item.id}
                item={item}
                index={index}
                total={items.length}
                disabled={busy}
                onMove={move}
                onRemove={() => {
                  invalidate()
                  setItems((prev) => prev.filter((p) => p.id !== item.id))
                }}
              />
            ))}
          </ol>
          <div className="grid gap-5 sm:grid-cols-2">
            <Segmented
              label="Page size"
              value={pageSize}
              onChange={(v) => {
                setPageSize(v)
                invalidate()
              }}
              options={[
                { value: 'a4', label: 'A4' },
                { value: 'letter', label: 'Letter' },
                { value: 'fit', label: 'Fit image' },
              ]}
              disabled={busy}
            />
            <Segmented
              label="Margin"
              value={margin}
              onChange={(v) => {
                setMargin(v)
                invalidate()
              }}
              options={[
                { value: '0', label: 'None' },
                { value: '18', label: 'Small' },
                { value: '36', label: 'Large' },
              ]}
              disabled={busy}
            />
          </div>
          {busy ? (
            <ProgressBar value={progress ?? 0} label="Creating PDF…" />
          ) : (
            <div className="flex flex-wrap gap-3">
              <PrimaryButton onClick={create}>
                <Sparkles aria-hidden="true" className="size-4" />
                {result ? 'Create again' : 'Create PDF'}
              </PrimaryButton>
            </div>
          )}
        </ToolStep>
      )}

      {items.length > 0 && (
        <ToolStep number={3} title="Preview and download">
          {result && resultUrl ? (
            <>
              <StatusMessage tone="success">
                Your PDF has {items.length} {items.length === 1 ? 'page' : 'pages'} · {formatBytes(result.size)}
              </StatusMessage>
              <iframe
                src={resultUrl}
                title="Preview of your PDF"
                className="h-[60vh] w-full rounded-lg border border-border bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                Preview not showing on your phone?{' '}
                <a href={resultUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1 underline">
                  Open it in a new tab <ExternalLink aria-hidden="true" className="size-3" />
                </a>
              </p>
              <div className="flex flex-wrap gap-3">
                <PrimaryButton onClick={() => downloadBlob(result, 'images.pdf')}>
                  <Download aria-hidden="true" className="size-4" />
                  Download PDF
                </PrimaryButton>
                <SecondaryButton
                  onClick={() => {
                    setItems([])
                    setResult(null)
                  }}
                >
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Start over
                </SecondaryButton>
              </div>
            </>
          ) : (
            <StatusMessage tone="info">
              Click <strong className="font-semibold">Create PDF</strong>. The preview and download button appear
              here when it is ready.
            </StatusMessage>
          )}
        </ToolStep>
      )}
    </div>
  )
}

function PageRow({
  item,
  index,
  total,
  disabled,
  onMove,
  onRemove,
}: {
  item: Item
  index: number
  total: number
  disabled: boolean
  onMove: (index: number, delta: number) => void
  onRemove: () => void
}) {
  const url = useObjectUrl(item.file)
  return (
    <li className="flex min-w-0 items-center gap-3 rounded-lg border border-border p-2">
      <span className="w-6 shrink-0 text-center text-sm font-semibold tabular-nums text-muted-foreground">
        {index + 1}
      </span>
      <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded bg-muted">
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="max-h-full max-w-full object-contain" />
        )}
      </div>
      <span className="min-w-0 flex-1 truncate text-sm" title={item.file.name}>
        {item.file.name}
      </span>
      <div className="flex shrink-0 gap-0.5">
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          aria-label={`Move ${item.file.name} up`}
          disabled={disabled || index === 0}
          onClick={() => onMove(index, -1)}
        >
          <ArrowUp className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          aria-label={`Move ${item.file.name} down`}
          disabled={disabled || index === total - 1}
          onClick={() => onMove(index, 1)}
        >
          <ArrowDown className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          aria-label={`Remove ${item.file.name}`}
          disabled={disabled}
          onClick={onRemove}
        >
          <X className="size-4" />
        </Button>
      </div>
    </li>
  )
}
