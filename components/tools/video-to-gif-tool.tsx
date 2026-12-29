'use client'

import { useEffect, useRef, useState } from 'react'
import { Download, RotateCcw, Sparkles, Square } from 'lucide-react'
import {
  Field,
  FileDropzone,
  MediaFrame,
  PrimaryButton,
  ProgressBar,
  RangeField,
  SecondaryButton,
  SelectedFile,
  Segmented,
  StatusMessage,
  ToolStep,
} from '@/components/tools/ui'
import { baseName, createCanvas, downloadBlob, formatBytes, formatDuration } from '@/lib/media'
import { useObjectUrl } from '@/lib/use-object-url'
import { type VideoMeta, createVideo, seekTo, waitForMetadata } from '@/lib/video'

const MAX_LENGTH = 15
const WIDTHS = ['240', '320', '480', '640'] as const
const FPS = ['5', '10', '15'] as const

export function VideoToGifTool() {
  const [file, setFile] = useState<File | null>(null)
  const sourceUrl = useObjectUrl(file)
  const [meta, setMeta] = useState<VideoMeta | null>(null)
  const [start, setStart] = useState(0)
  const [length, setLength] = useState(4)
  const [width, setWidth] = useState<(typeof WIDTHS)[number]>('480')
  const [fps, setFps] = useState<(typeof FPS)[number]>('10')
  const [progress, setProgress] = useState<number | null>(null)
  const [result, setResult] = useState<Blob | null>(null)
  const [error, setError] = useState<string | null>(null)
  const resultUrl = useObjectUrl(result)
  const previewRef = useRef<HTMLVideoElement>(null)
  const cancelRef = useRef(false)
  const busy = progress !== null

  useEffect(() => () => void (cancelRef.current = true), [])

  const maxLength = meta ? Math.max(0.5, Math.min(MAX_LENGTH, meta.duration - start)) : MAX_LENGTH
  const effectiveLength = Math.min(length, maxLength)

  const onFiles = ([next]: File[]) => {
    setError(null)
    setResult(null)
    setMeta(null)
    if (!next.type.startsWith('video/')) {
      setError('Please choose a video file (MP4, WebM or MOV).')
      return
    }
    setFile(next)
    setStart(0)
  }

  const reset = () => {
    cancelRef.current = true
    setFile(null)
    setMeta(null)
    setResult(null)
    setError(null)
  }

  const edit = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value)
    setResult(null)
  }

  const onStart = (value: number) => {
    edit(setStart)(value)
    if (previewRef.current) previewRef.current.currentTime = value
  }

  const convert = async () => {
    if (!sourceUrl || !meta) return
    cancelRef.current = false
    setError(null)
    setResult(null)
    setProgress(0)
    const video = createVideo(sourceUrl)
    try {
      const info = await waitForMetadata(video)
      const { GIFEncoder, quantize, applyPalette } = await import('gifenc')
      const outW = Math.min(Number(width), info.width)
      const outH = Math.max(2, Math.round((outW * info.height) / info.width))
      const { ctx } = createCanvas(outW, outH)
      ctx.imageSmoothingQuality = 'high'
      const frameRate = Number(fps)
      const frames = Math.max(1, Math.floor(effectiveLength * frameRate))
      const delay = Math.round(1000 / frameRate)
      const gif = GIFEncoder()

      for (let i = 0; i < frames; i++) {
        if (cancelRef.current) return
        await seekTo(video, start + i / frameRate)
        ctx.drawImage(video, 0, 0, outW, outH)
        const { data } = ctx.getImageData(0, 0, outW, outH)
        const palette = quantize(data, 256)
        gif.writeFrame(applyPalette(data, palette), outW, outH, { palette, delay })
        setProgress((i + 1) / frames)
      }
      gif.finish()
      setResult(new Blob([gif.bytes() as BlobPart], { type: 'image/gif' }))
    } catch (e) {
      setError((e as Error).message || 'Conversion failed. Please try a different video.')
    } finally {
      video.removeAttribute('src')
      video.load()
      setProgress(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolStep number={1} title="Upload a video">
        {file ? (
          <SelectedFile
            name={file.name}
            detail={
              meta
                ? `${meta.width} × ${meta.height} px · ${formatDuration(meta.duration)} · ${formatBytes(file.size)}`
                : formatBytes(file.size)
            }
            onReset={reset}
            disabled={busy}
          />
        ) : (
          <FileDropzone accept="video/*" onFiles={onFiles} title="Choose a video" hint="MP4, WebM or MOV" />
        )}
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
      </ToolStep>

      {file && sourceUrl && (
        <ToolStep number={2} title="Choose the clip and size">
          <MediaFrame>
            <video
              ref={previewRef}
              src={sourceUrl}
              muted
              playsInline
              controls
              preload="auto"
              aria-label="Your uploaded video"
              onLoadedMetadata={(e) => {
                const v = e.currentTarget
                if (!v.videoWidth) return setError('This video has no picture track your browser can read.')
                setMeta({ width: v.videoWidth, height: v.videoHeight, duration: v.duration })
              }}
              onError={() => setError('Your browser cannot play this video format. Try MP4 (H.264) or WebM.')}
              className="block h-auto max-h-[50vh] w-auto max-w-full"
            />
          </MediaFrame>
          {meta && (
            <div className="grid gap-5 sm:grid-cols-2">
              <RangeField
                label="Start time"
                value={start}
                min={0}
                max={Math.max(0, meta.duration - 0.5)}
                step={0.1}
                onChange={onStart}
                format={(v) => `${v.toFixed(1)} s`}
                disabled={busy}
              />
              <RangeField
                label="Length"
                value={effectiveLength}
                min={0.5}
                max={maxLength}
                step={0.5}
                onChange={edit(setLength)}
                format={(v) => `${v.toFixed(1)} s`}
                disabled={busy}
              />
              <Segmented
                label="Width"
                value={width}
                onChange={edit(setWidth)}
                options={WIDTHS.map((w) => ({ value: w, label: `${w}px` }))}
                disabled={busy}
              />
              <Segmented
                label="Smoothness"
                value={fps}
                onChange={edit(setFps)}
                options={FPS.map((f) => ({ value: f, label: `${f} fps` }))}
                disabled={busy}
              />
            </div>
          )}
          {meta && (
            <Field label="Summary">
              <p className="text-sm text-muted-foreground">
                {Math.floor(effectiveLength * Number(fps))} frames from {start.toFixed(1)} s to{' '}
                {(start + effectiveLength).toFixed(1)} s, {Math.min(Number(width), meta.width)} px wide. Larger
                widths and more frames make bigger files.
              </p>
            </Field>
          )}
          {busy ? (
            <div className="flex flex-col gap-3">
              <ProgressBar value={progress ?? 0} label="Creating GIF…" />
              <div>
                <SecondaryButton
                  onClick={() => {
                    cancelRef.current = true
                    setProgress(null)
                  }}
                >
                  <Square aria-hidden="true" className="size-4" />
                  Cancel
                </SecondaryButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <PrimaryButton onClick={convert} disabled={!meta}>
                <Sparkles aria-hidden="true" className="size-4" />
                {result ? 'Convert again' : 'Convert to GIF'}
              </PrimaryButton>
            </div>
          )}
        </ToolStep>
      )}

      {file && (
        <ToolStep number={3} title="Preview and download">
          {result && resultUrl ? (
            <>
              <StatusMessage tone="success">Your GIF is ready. Size: {formatBytes(result.size)}</StatusMessage>
              <MediaFrame>
                <div className="aspect-auto w-full max-w-96">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resultUrl}
                    alt="Preview of your animated GIF"
                    className="block h-auto w-full max-w-full object-contain"
                  />
                </div>
              </MediaFrame>
              <div className="flex flex-wrap gap-3">
                <PrimaryButton onClick={() => downloadBlob(result, `${baseName(file.name)}.gif`)}>
                  <Download aria-hidden="true" className="size-4" />
                  Download GIF
                </PrimaryButton>
                <SecondaryButton onClick={() => setResult(null)}>
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Adjust and redo
                </SecondaryButton>
              </div>
            </>
          ) : (
            <StatusMessage tone="info">
              Click <strong className="font-semibold">Convert to GIF</strong>. The animated preview and download
              button appear here when it is ready.
            </StatusMessage>
          )}
        </ToolStep>
      )}
    </div>
  )
}
