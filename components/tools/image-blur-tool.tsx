'use client'

import { useState } from 'react'
import { Download, RotateCcw, Sparkles } from 'lucide-react'
import { EffectControls } from '@/components/tools/effect-controls'
import { RegionSelector } from '@/components/tools/region-selector'
import {
  FileDropzone,
  MediaFrame,
  PrimaryButton,
  SecondaryButton,
  SelectedFile,
  StatusMessage,
  ToolStep,
} from '@/components/tools/ui'
import {
  DEFAULT_REGION,
  type EffectMode,
  type Region,
  applyRegionEffect,
  baseName,
  canvasToBlob,
  createCanvas,
  downloadBlob,
  formatBytes,
  loadImageFromFile,
} from '@/lib/media'
import { useObjectUrl } from '@/lib/use-object-url'

const OUTPUT_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
}

export function ImageBlurTool() {
  const [file, setFile] = useState<File | null>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [region, setRegion] = useState<Region>(DEFAULT_REGION)
  const [mode, setMode] = useState<EffectMode>('blur')
  const [strength, setStrength] = useState(60)
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const resultUrl = useObjectUrl(result)

  const onFiles = async ([next]: File[]) => {
    setError(null)
    setResult(null)
    if (!next.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, WebP or GIF).')
      return
    }
    try {
      const img = await loadImageFromFile(next)
      if (image) URL.revokeObjectURL(image.src)
      setFile(next)
      setImage(img)
      setRegion(DEFAULT_REGION)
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

  const edit = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value)
    setResult(null)
  }

  const startBlur = async () => {
    if (!image || !file) return
    setBusy(true)
    setError(null)
    try {
      const { canvas, ctx } = createCanvas(image.naturalWidth, image.naturalHeight)
      ctx.drawImage(image, 0, 0)
      applyRegionEffect(
        ctx,
        image,
        canvas.width,
        canvas.height,
        region,
        mode,
        strength,
        document.createElement('canvas'),
      )
      const type = OUTPUT_TYPES[file.type] ? file.type : 'image/png'
      setResult(await canvasToBlob(canvas, type, 0.92))
    } catch (e) {
      setError((e as Error).message || 'Something went wrong while blurring the image.')
    } finally {
      setBusy(false)
    }
  }

  const download = () => {
    if (!result || !file) return
    const ext = OUTPUT_TYPES[result.type] ?? 'png'
    downloadBlob(result, `${baseName(file.name)}-blurred.${ext}`)
  }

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
          <FileDropzone accept="image/*" onFiles={onFiles} title="Choose an image" hint="JPG, PNG, WebP or GIF" />
        )}
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
      </ToolStep>

      {image && (
        <ToolStep
          number={2}
          title="Place the box and choose an effect"
          description="Drag the box over what you want to hide. Drag its corners to resize, or drag on the image to draw a new box."
        >
          <MediaFrame>
            <RegionSelector region={region} onChange={edit(setRegion)} disabled={busy}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.src}
                alt="Your uploaded image"
                draggable={false}
                className="block h-auto max-h-[60vh] w-auto max-w-full"
              />
            </RegionSelector>
          </MediaFrame>
          <EffectControls
            mode={mode}
            strength={strength}
            onModeChange={edit(setMode)}
            onStrengthChange={edit(setStrength)}
            disabled={busy}
          />
          <div className="flex flex-wrap gap-3">
            <PrimaryButton onClick={startBlur} disabled={busy} busy={busy}>
              {!busy && <Sparkles aria-hidden="true" className="size-4" />}
              {busy ? 'Blurring…' : result ? 'Blur again' : 'Start Blur'}
            </PrimaryButton>
          </div>
        </ToolStep>
      )}

      {image && (
        <ToolStep number={3} title="Preview and download">
          {result && resultUrl ? (
            <>
              <StatusMessage tone="success">
                Done. Check the preview below, then download. Size: {formatBytes(result.size)}
              </StatusMessage>
              <MediaFrame>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resultUrl}
                  alt="Preview of your image with the selected area hidden"
                  className="block h-auto max-h-[60vh] w-auto max-w-full"
                />
              </MediaFrame>
              <div className="flex flex-wrap gap-3">
                <PrimaryButton onClick={download}>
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
              Click <strong className="font-semibold">Start Blur</strong> to see the result here. The download
              button appears once the preview is ready.
            </StatusMessage>
          )}
        </ToolStep>
      )}
    </div>
  )
}
