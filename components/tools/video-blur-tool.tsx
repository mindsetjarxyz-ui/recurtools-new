'use client'

import { useEffect, useRef, useState } from 'react'
import { Download, RotateCcw, Sparkles, Square } from 'lucide-react'
import { EffectControls } from '@/components/tools/effect-controls'
import { RegionSelector } from '@/components/tools/region-selector'
import {
  FileDropzone,
  MediaFrame,
  PrimaryButton,
  ProgressBar,
  RangeField,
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
  createCanvas,
  downloadBlob,
  formatBytes,
  formatDuration,
} from '@/lib/media'
import { useObjectUrl } from '@/lib/use-object-url'
import { type VideoMeta, canRecordCanvas, createVideo, pickRecorderMimeType, seekTo, waitForMetadata } from '@/lib/video'

const MAX_EDGE = 1920

type Job = { cancel: () => void }

export function VideoBlurTool() {
  const [file, setFile] = useState<File | null>(null)
  const sourceUrl = useObjectUrl(file)
  const [meta, setMeta] = useState<VideoMeta | null>(null)
  const [scrub, setScrub] = useState(0)
  const [region, setRegion] = useState<Region>(DEFAULT_REGION)
  const [mode, setMode] = useState<EffectMode>('blur')
  const [strength, setStrength] = useState(60)
  const [keepAudio, setKeepAudio] = useState(true)
  const [progress, setProgress] = useState<number | null>(null)
  const [result, setResult] = useState<Blob | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [supported, setSupported] = useState(true)
  const resultUrl = useObjectUrl(result)
  const previewRef = useRef<HTMLVideoElement>(null)
  const jobRef = useRef<Job | null>(null)
  const busy = progress !== null

  useEffect(() => {
    setSupported(canRecordCanvas())
    return () => jobRef.current?.cancel()
  }, [])

  const onFiles = ([next]: File[]) => {
    setError(null)
    setNotice(null)
    setResult(null)
    setMeta(null)
    if (!next.type.startsWith('video/')) {
      setError('Please choose a video file (MP4, WebM or MOV).')
      return
    }
    setFile(next)
    setRegion(DEFAULT_REGION)
    setScrub(0)
  }

  const reset = () => {
    jobRef.current?.cancel()
    setFile(null)
    setMeta(null)
    setResult(null)
    setError(null)
    setNotice(null)
  }

  const edit = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value)
    setResult(null)
  }

  const onScrub = (value: number) => {
    setScrub(value)
    if (previewRef.current) previewRef.current.currentTime = value
  }

  const start = async () => {
    if (!sourceUrl || !meta) return
    setError(null)
    setNotice(null)
    setResult(null)
    setProgress(0)

    // Created inside the click handler so the browser treats audio playback as user-initiated.
    let audioCtx: AudioContext | null = null
    if (keepAudio) {
      try {
        audioCtx = new AudioContext()
      } catch {
        audioCtx = null
      }
    }

    const video = createVideo(sourceUrl, !audioCtx)
    let cancelled = false
    let recorder: MediaRecorder | null = null
    const cleanup = () => {
      video.pause()
      video.removeAttribute('src')
      video.load()
      audioCtx?.close().catch(() => {})
    }
    jobRef.current = {
      cancel: () => {
        cancelled = true
        if (recorder && recorder.state !== 'inactive') recorder.stop()
        cleanup()
      },
    }

    try {
      const info = await waitForMetadata(video)
      await seekTo(video, 0)
      const scale = Math.min(1, MAX_EDGE / Math.max(info.width, info.height))
      const width = Math.round((info.width * scale) / 2) * 2
      const height = Math.round((info.height * scale) / 2) * 2
      const { canvas, ctx } = createCanvas(width, height)
      const scratch = document.createElement('canvas')
      const draw = () => {
        ctx.drawImage(video, 0, 0, width, height)
        applyRegionEffect(ctx, canvas, width, height, region, mode, strength, scratch)
      }
      draw()

      const stream = canvas.captureStream(30)
      let audioIncluded = false
      if (audioCtx) {
        try {
          const source = audioCtx.createMediaElementSource(video)
          const destination = audioCtx.createMediaStreamDestination()
          source.connect(destination)
          const tracks = destination.stream.getAudioTracks()
          tracks.forEach((track) => stream.addTrack(track))
          audioIncluded = tracks.length > 0
          if (audioCtx.state === 'suspended') await audioCtx.resume()
        } catch {
          audioIncluded = false
          video.muted = true
        }
      }

      const mimeType = pickRecorderMimeType()!
      recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 })
      const chunks: BlobPart[] = []
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      const finished = new Promise<Blob>((resolve) => {
        recorder!.onstop = () => resolve(new Blob(chunks, { type: mimeType.split(';')[0] }))
      })

      const hasFrameCallback = 'requestVideoFrameCallback' in video
      const loop = () => {
        if (cancelled || video.ended) return
        draw()
        setProgress(info.duration ? video.currentTime / info.duration : 0)
        if (hasFrameCallback) video.requestVideoFrameCallback(loop)
        else requestAnimationFrame(loop)
      }

      recorder.start(500)
      try {
        await video.play()
      } catch {
        if (!video.muted) {
          video.muted = true
          audioIncluded = false
          await video.play()
        } else throw new Error('The video could not be played for processing.')
      }
      loop()
      await new Promise<void>((resolve) => video.addEventListener('ended', () => resolve(), { once: true }))
      draw()
      if (recorder.state !== 'inactive') recorder.stop()
      const blob = await finished
      if (cancelled) return
      cleanup()
      if (!blob.size) throw new Error('The browser produced an empty video. Please try again.')
      setResult(blob)
      if (keepAudio && !audioIncluded) {
        setNotice('Your browser did not allow the audio track to be captured, so this export is silent.')
      }
    } catch (e) {
      cleanup()
      if (!cancelled) setError((e as Error).message || 'Processing failed. Please try a different video.')
    } finally {
      jobRef.current = null
      setProgress(null)
    }
  }

  const cancel = () => {
    jobRef.current?.cancel()
    setProgress(null)
  }

  const extension = result?.type.includes('mp4') ? 'mp4' : 'webm'

  return (
    <div className="flex flex-col gap-4">
      {!supported && (
        <StatusMessage tone="error">
          Your browser cannot record video from a canvas. Please use a recent version of Chrome, Edge, Firefox or
          Safari on desktop.
        </StatusMessage>
      )}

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
          <FileDropzone accept="video/*" onFiles={onFiles} title="Choose a video" hint="MP4, WebM or MOV · best under 3 minutes" />
        )}
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
      </ToolStep>

      {file && sourceUrl && (
        <ToolStep
          number={2}
          title="Place the box and choose an effect"
          description="The box stays in the same place for the whole video. Scrub through to check it covers what you need."
        >
          <MediaFrame>
            <RegionSelector region={region} onChange={edit(setRegion)} disabled={busy}>
              <video
                ref={previewRef}
                src={sourceUrl}
                muted
                playsInline
                preload="auto"
                aria-label="Your uploaded video"
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget
                  if (!v.videoWidth) {
                    setError('This video has no picture track your browser can read.')
                    return
                  }
                  setMeta({ width: v.videoWidth, height: v.videoHeight, duration: v.duration })
                }}
                onError={() => setError('Your browser cannot play this video format. Try MP4 (H.264) or WebM.')}
                className="pointer-events-none block h-auto max-h-[55vh] w-auto max-w-full"
              />
            </RegionSelector>
          </MediaFrame>
          {meta && (
            <RangeField
              label="Preview position"
              value={scrub}
              min={0}
              max={Math.max(0.1, meta.duration)}
              step={0.1}
              onChange={onScrub}
              format={(v) => `${formatDuration(v)} / ${formatDuration(meta.duration)}`}
              disabled={busy}
            />
          )}
          <EffectControls
            mode={mode}
            strength={strength}
            onModeChange={edit(setMode)}
            onStrengthChange={edit(setStrength)}
            disabled={busy}
          />
          <label className="flex items-center gap-2.5 text-sm text-foreground">
            <input
              type="checkbox"
              checked={keepAudio}
              onChange={(e) => edit(setKeepAudio)(e.target.checked)}
              disabled={busy}
              className="size-4 accent-primary"
            />
            Keep original audio (when your browser allows it)
          </label>
          <StatusMessage tone="info">
            Processing runs in real time: a 1-minute video takes about 1 minute. Keep this tab open and visible.
            The result is usually WebM (MP4 on Safari).
          </StatusMessage>
          {busy ? (
            <div className="flex flex-col gap-3">
              <ProgressBar value={progress ?? 0} label="Processing video…" />
              <div>
                <SecondaryButton onClick={cancel}>
                  <Square aria-hidden="true" className="size-4" />
                  Cancel
                </SecondaryButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <PrimaryButton onClick={start} disabled={!meta || !supported}>
                <Sparkles aria-hidden="true" className="size-4" />
                {result ? 'Blur again' : 'Start Blur'}
              </PrimaryButton>
            </div>
          )}
        </ToolStep>
      )}

      {file && (
        <ToolStep number={3} title="Preview and download">
          {result && resultUrl ? (
            <>
              <StatusMessage tone="success">
                Done. Play the preview to check it, then download. Size: {formatBytes(result.size)}
              </StatusMessage>
              {notice && <StatusMessage tone="info">{notice}</StatusMessage>}
              <MediaFrame className="bg-foreground">
                <video
                  src={resultUrl}
                  controls
                  playsInline
                  aria-label="Preview of the processed video"
                  className="block h-auto max-h-[55vh] w-auto max-w-full"
                />
              </MediaFrame>
              <div className="flex flex-wrap gap-3">
                <PrimaryButton onClick={() => downloadBlob(result, `${baseName(file.name)}-blurred.${extension}`)}>
                  <Download aria-hidden="true" className="size-4" />
                  Download video
                </PrimaryButton>
                <SecondaryButton onClick={() => setResult(null)}>
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Adjust and redo
                </SecondaryButton>
              </div>
            </>
          ) : (
            <StatusMessage tone="info">
              Click <strong className="font-semibold">Start Blur</strong> to process the video. The preview and
              download button appear here when it is finished.
            </StatusMessage>
          )}
        </ToolStep>
      )}
    </div>
  )
}
