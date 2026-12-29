'use client'

import { useId, useState } from 'react'
import { Download, RotateCcw, Sparkles } from 'lucide-react'
import {
  Field,
  FileDropzone,
  MediaFrame,
  PrimaryButton,
  SecondaryButton,
  SelectedFile,
  Segmented,
  StatusMessage,
  ToolStep,
  inputClass,
} from '@/components/tools/ui'
import { cn } from '@/lib/utils'
import { baseName, canvasToBlob, createCanvas, downloadBlob, formatBytes, loadImageFromFile } from '@/lib/media'
import { useObjectUrl } from '@/lib/use-object-url'

type Format = 'image/jpeg' | 'image/webp'
const PRESETS = [20, 50, 100, 200, 500]

type Result = { blob: Blob; width: number; height: number; untouched: boolean }

async function compressToTarget(img: HTMLImageElement, targetBytes: number, format: Format): Promise<Result | null> {
  let scale = 1
  for (let attempt = 0; attempt < 14; attempt++) {
    const width = Math.max(16, Math.round(img.naturalWidth * scale))
    const height = Math.max(16, Math.round(img.naturalHeight * scale))
    const { canvas, ctx } = createCanvas(width, height)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, width, height)

    let lo = 0.05
    let hi = 0.95
    let best: Blob | null = null
    for (let i = 0; i < 8; i++) {
      const q = (lo + hi) / 2
      const blob = await canvasToBlob(canvas, format, q)
      if (blob.type !== format) throw new Error('Your browser cannot create this format. Try JPG instead.')
      if (blob.size <= targetBytes) {
        best = blob
        lo = q
      } else hi = q
    }
    if (best) return { blob: best, width, height, untouched: false }
    if (width <= 16 && height <= 16) break
    scale *= 0.8
  }
  return null
}

export function ImageCompressTool() {
  const targetId = useId()
  const [file, setFile] = useState<File | null>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [target, setTarget] = useState('100')
  const [format, setFormat] = useState<Format>('image/jpeg')
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const resultUrl = useObjectUrl(result?.blob)
  const originalUrl = image?.src

  const targetKb = Number(target)
  const targetValid = Number.isFinite(targetKb) && targetKb >= 5 && targetKb <= 20000

  const onFiles = async ([next]: File[]) => {
    setError(null)
    setResult(null)
    if (!next.type.startsWith('image/')) return setError('Please choose an image file (JPG, PNG or WebP).')
    try {
      const img = await loadImageFromFile(next)
      if (image) URL.revokeObjectURL(image.src)
      setFile(next)
      setImage(img)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const reset = () => {
    if (image) URL.revokeObjectURL(image.src)
    setFile(null)
    setImage(null)
    setResult(null)
    setError(null)
  }

  const compress = async () => {
    if (!file || !image || !targetValid) return
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const targetBytes = Math.floor(targetKb * 1024)
      if (file.size <= targetBytes && file.type === format) {
        setResult({ blob: file, width: image.naturalWidth, height: image.naturalHeight, untouched: true })
        return
      }
      const out = await compressToTarget(image, targetBytes, format)
      if (!out) setError(`This image cannot be made smaller than ${targetKb} KB. Try a larger target.`)
      else setResult(out)
    } catch (e) {
      setError((e as Error).message || 'Compression failed.')
    } finally {
      setBusy(false)
    }
  }

  const saved = file && result ? Math.max(0, Math.round((1 - result.blob.size / file.size) * 100)) : 0
  const ext = format === 'image/webp' ? 'webp' : 'jpg'

  return (
    <div className="flex flex-col gap-4">
      <ToolStep number={1} title="Upload an image">
        {file && image ? (
          <SelectedFile
            name={file.name}
            detail={`${image.naturalWidth} × ${image.naturalHeight} px · ${formatBytes(file.size)}`}
            onReset={reset}
            disabled={busy}
          />
        ) : (
          <FileDropzone accept="image/*" onFiles={onFiles} title="Choose an image" hint="JPG, PNG or WebP" />
        )}
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
      </ToolStep>

      {file && image && (
        <ToolStep number={2} title="Set your target size">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Target size (KB)"
              htmlFor={targetId}
              hint={targetValid ? `Result will be ${targetKb} KB or smaller.` : 'Enter a number between 5 and 20000.'}
            >
              <input
                id={targetId}
                type="number"
                inputMode="numeric"
                min={5}
                max={20000}
                value={target}
                onChange={(e) => {
                  setTarget(e.target.value)
                  setResult(null)
                }}
                aria-invalid={!targetValid}
                disabled={busy}
                className={inputClass}
              />
              <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Common sizes">
                {PRESETS.map((kb) => (
                  <button
                    key={kb}
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setTarget(String(kb))
                      setResult(null)
                    }}
                    aria-pressed={target === String(kb)}
                    className={cn(
                      'h-8 rounded-full border px-3 text-xs font-medium transition-colors',
                      target === String(kb)
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border hover:bg-muted',
                    )}
                  >
                    {kb} KB
                  </button>
                ))}
              </div>
            </Field>
            <Segmented
              label="Output format"
              value={format}
              onChange={(v) => {
                setFormat(v)
                setResult(null)
              }}
              options={[
                { value: 'image/jpeg', label: 'JPG' },
                { value: 'image/webp', label: 'WebP' },
              ]}
              disabled={busy}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <PrimaryButton onClick={compress} disabled={busy || !targetValid} busy={busy}>
              {!busy && <Sparkles aria-hidden="true" className="size-4" />}
              {busy ? 'Compressing…' : result ? 'Compress again' : 'Compress'}
            </PrimaryButton>
          </div>
        </ToolStep>
      )}

      {file && image && (
        <ToolStep number={3} title="Compare and download">
          {result && resultUrl ? (
            <>
              <StatusMessage tone="success">
                {result.untouched
                  ? `Your image is already under ${targetKb} KB, so it was kept as is.`
                  : `Done — ${saved}% smaller and within your ${targetKb} KB target.`}
              </StatusMessage>
              <div className="grid gap-4 md:grid-cols-2">
                <Comparison
                  label="Before"
                  size={formatBytes(file.size)}
                  dims={`${image.naturalWidth} × ${image.naturalHeight}`}
                  src={originalUrl!}
                />
                <Comparison
                  label="After"
                  size={formatBytes(result.blob.size)}
                  dims={`${result.width} × ${result.height}`}
                  src={resultUrl}
                  highlight
                />
              </div>
              {!result.untouched && (result.width !== image.naturalWidth) && (
                <StatusMessage tone="info">
                  Dimensions were reduced to reach the target size. Choose a larger target to keep more pixels.
                </StatusMessage>
              )}
              <div className="flex flex-wrap gap-3">
                <PrimaryButton
                  onClick={() =>
                    downloadBlob(
                      result.blob,
                      result.untouched ? file.name : `${baseName(file.name)}-${targetKb}kb.${ext}`,
                    )
                  }
                >
                  <Download aria-hidden="true" className="size-4" />
                  Download image
                </PrimaryButton>
                <SecondaryButton onClick={() => setResult(null)}>
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Adjust and redo
                </SecondaryButton>
              </div>
            </>
          ) : (
            <StatusMessage tone="info">
              Click <strong className="font-semibold">Compress</strong> to see the before and after sizes here.
            </StatusMessage>
          )}
        </ToolStep>
      )}
    </div>
  )
}

function Comparison({
  label,
  size,
  dims,
  src,
  highlight,
}: {
  label: string
  size: string
  dims: string
  src: string
  highlight?: boolean
}) {
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <MediaFrame className="h-56 sm:h-64">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`${label} compression`} className="block max-h-full max-w-full object-contain" />
      </MediaFrame>
      <figcaption className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-muted-foreground">
          <span className={highlight ? 'font-semibold text-success' : 'text-foreground'}>{size}</span> · {dims} px
        </span>
      </figcaption>
    </figure>
  )
}
