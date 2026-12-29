'use client'

import { useState } from 'react'
import { Download, RotateCcw, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  FileDropzone,
  PrimaryButton,
  ProgressBar,
  RangeField,
  SecondaryButton,
  Segmented,
  StatusMessage,
  ToolStep,
} from '@/components/tools/ui'
import { baseName, canvasToBlob, createCanvas, downloadBlob, formatBytes, loadImageFromFile } from '@/lib/media'
import { useObjectUrl } from '@/lib/use-object-url'

type Format = 'image/jpeg' | 'image/png' | 'image/webp'
const FORMATS: { value: Format; label: string; ext: string }[] = [
  { value: 'image/jpeg', label: 'JPG', ext: 'jpg' },
  { value: 'image/png', label: 'PNG', ext: 'png' },
  { value: 'image/webp', label: 'WebP', ext: 'webp' },
]
const MAX_FILES = 30

type Item = { id: string; file: File; result?: Blob; name?: string; error?: string }

/** Gives every successful item a distinct output name (test-image.webp, test-image-1.webp, …). */
function withUniqueNames(items: Item[], ext: string): Item[] {
  const used = new Set<string>()
  return items.map((item) => {
    if (!item.result) return item
    const base = baseName(item.file.name)
    let name = `${base}.${ext}`
    for (let n = 1; used.has(name.toLowerCase()); n++) name = `${base}-${n}.${ext}`
    used.add(name.toLowerCase())
    return { ...item, name }
  })
}

export function ImageConverterTool() {
  const [items, setItems] = useState<Item[]>([])
  const [format, setFormat] = useState<Format>('image/webp')
  const [quality, setQuality] = useState(90)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const busy = progress !== null
  const ext = FORMATS.find((f) => f.value === format)!.ext
  const done = items.length > 0 && items.every((item) => item.result || item.error)
  const successes = items.filter((item) => item.result)

  const clearResults = () => setItems((prev) => prev.map(({ id, file }) => ({ id, file })))

  const onFiles = (files: File[]) => {
    setError(null)
    const images = files.filter((f) => f.type.startsWith('image/'))
    if (images.length < files.length) setError('Some files were skipped because they are not images.')
    setItems((prev) => {
      const next = [
        ...prev.map(({ id, file }) => ({ id, file })),
        ...images.map((file) => ({ id: crypto.randomUUID(), file })),
      ]
      if (next.length > MAX_FILES) setError(`You can convert up to ${MAX_FILES} images at once.`)
      return next.slice(0, MAX_FILES)
    })
  }

  const convert = async () => {
    setError(null)
    setProgress(0)
    const next: Item[] = []
    for (let i = 0; i < items.length; i++) {
      const { id, file } = items[i]
      try {
        const img = await loadImageFromFile(file)
        const { canvas, ctx } = createCanvas(img.naturalWidth, img.naturalHeight)
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
        }
        ctx.drawImage(img, 0, 0)
        URL.revokeObjectURL(img.src)
        const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality / 100)
        if (blob.type !== format) throw new Error(`Your browser cannot create ${ext.toUpperCase()} files.`)
        next.push({ id, file, result: blob })
      } catch (e) {
        next.push({ id, file, error: (e as Error).message })
      }
      setProgress((i + 1) / items.length)
    }
    setItems(withUniqueNames(next, ext))
    setProgress(null)
  }

  const downloadAll = async () => {
    for (const item of successes) {
      downloadBlob(item.result!, item.name ?? `${baseName(item.file.name)}.${ext}`)
      await new Promise((r) => setTimeout(r, 350))
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolStep number={1} title="Add images" description={`Up to ${MAX_FILES} images. JPG, PNG, WebP, GIF, BMP or AVIF.`}>
        <FileDropzone
          accept="image/*"
          multiple
          onFiles={onFiles}
          title={items.length ? 'Add more images' : 'Choose images'}
          hint="You can select several files at once"
          compact={items.length > 0}
        />
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
        {items.length > 0 && !done && (
          <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium" title={item.file.name}>
                    {item.file.name}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatBytes(item.file.size)}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 shrink-0"
                  aria-label={`Remove ${item.file.name}`}
                  disabled={busy}
                  onClick={() => setItems((prev) => prev.filter((p) => p.id !== item.id))}
                >
                  <X className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </ToolStep>

      {items.length > 0 && (
        <ToolStep number={2} title="Choose format and quality">
          <div className="grid gap-5 sm:grid-cols-2">
            <Segmented
              label="Convert to"
              value={format}
              options={FORMATS}
              onChange={(v) => {
                setFormat(v)
                clearResults()
              }}
              disabled={busy}
            />
            <RangeField
              label="Quality"
              value={quality}
              min={40}
              max={100}
              onChange={(v) => {
                setQuality(v)
                clearResults()
              }}
              format={(v) => (format === 'image/png' ? 'Lossless' : `${v}%`)}
              disabled={busy || format === 'image/png'}
            />
          </div>
          {format === 'image/jpeg' && (
            <StatusMessage tone="info">JPG has no transparency. Transparent areas will become white.</StatusMessage>
          )}
          {busy ? (
            <ProgressBar value={progress ?? 0} label="Converting images…" />
          ) : (
            <div className="flex flex-wrap gap-3">
              <PrimaryButton onClick={convert}>
                <Sparkles aria-hidden="true" className="size-4" />
                {done ? 'Convert again' : `Convert ${items.length} ${items.length === 1 ? 'image' : 'images'}`}
              </PrimaryButton>
            </div>
          )}
        </ToolStep>
      )}

      {items.length > 0 && (
        <ToolStep
          number={3}
          title="Preview and download"
          action={
            done && successes.length > 1 ? (
              <SecondaryButton onClick={downloadAll} className="h-9">
                <Download aria-hidden="true" className="size-4" />
                Download all ({successes.length})
              </SecondaryButton>
            ) : null
          }
        >
          {done ? (
            <>
              <StatusMessage tone={successes.length ? 'success' : 'error'}>
                {successes.length} of {items.length} converted to {ext.toUpperCase()}.
              </StatusMessage>
              <ul className="grid gap-3 sm:grid-cols-2">
                {items.map((item) => (
                  <ResultRow key={item.id} item={item} ext={ext} />
                ))}
              </ul>
              <div>
                <SecondaryButton onClick={() => setItems([])}>
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Start over
                </SecondaryButton>
              </div>
            </>
          ) : (
            <StatusMessage tone="info">
              Click <strong className="font-semibold">Convert</strong> to see previews. Download buttons appear
              for each image once it is ready.
            </StatusMessage>
          )}
        </ToolStep>
      )}
    </div>
  )
}

function ResultRow({ item, ext }: { item: Item; ext: string }) {
  const url = useObjectUrl(item.result)
  const name = item.name ?? `${baseName(item.file.name)}.${ext}`
  return (
    <li className="flex min-w-0 items-center gap-3 rounded-lg border border-border p-2.5">
      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`Converted preview of ${item.file.name}`} className="max-h-full max-w-full object-contain" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium" title={name}>
          {name}
        </span>
        {item.result ? (
          <span className="text-xs text-muted-foreground">
            {formatBytes(item.file.size)} → {formatBytes(item.result.size)}
          </span>
        ) : (
          <span className="text-xs text-destructive">{item.error}</span>
        )}
      </div>
      {item.result && (
        <Button
          variant="outline"
          size="icon"
          className="size-10 shrink-0"
          aria-label={`Download ${name}`}
          onClick={() => downloadBlob(item.result!, name)}
        >
          <Download className="size-4" />
        </Button>
      )}
    </li>
  )
}
