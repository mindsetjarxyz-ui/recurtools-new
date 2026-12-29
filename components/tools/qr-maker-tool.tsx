'use client'

import { useId, useState } from 'react'
import { Download, RotateCcw, Sparkles } from 'lucide-react'
import {
  Field,
  PrimaryButton,
  SecondaryButton,
  Segmented,
  StatusMessage,
  ToolStep,
  inputClass,
} from '@/components/tools/ui'
import { canvasToBlob, downloadBlob, formatBytes } from '@/lib/media'
import { useObjectUrl } from '@/lib/use-object-url'

type Size = '256' | '512' | '1024'
type Level = 'L' | 'M' | 'Q' | 'H'
const MAX_CHARS = 1500

function luminance(hex: string) {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(v.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

export function QrMakerTool() {
  const textId = useId()
  const fgId = useId()
  const bgId = useId()
  const [text, setText] = useState('https://')
  const [size, setSize] = useState<Size>('512')
  const [level, setLevel] = useState<Level>('M')
  const [fg, setFg] = useState('#111111')
  const [bg, setBg] = useState('#ffffff')
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const url = useObjectUrl(result)

  const value = text.trim()
  const ready = value.length > 0 && value !== 'https://'
  const lowContrast = contrast(fg, bg) < 4 || luminance(fg) > luminance(bg)

  const edit = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v)
    setResult(null)
  }

  const generate = async () => {
    setBusy(true)
    setError(null)
    try {
      const QRCode = (await import('qrcode')).default
      const canvas = document.createElement('canvas')
      await QRCode.toCanvas(canvas, value, {
        width: Number(size),
        margin: 4,
        errorCorrectionLevel: level,
        color: { dark: fg, light: bg },
      })
      setResult(await canvasToBlob(canvas, 'image/png'))
    } catch (e) {
      const message = (e as Error).message ?? ''
      setError(
        /too big|amount of data/i.test(message)
          ? 'This text is too long for a QR code. Shorten it or choose a lower error correction level.'
          : 'Could not create the QR code. Please check your text and try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolStep number={1} title="Enter a link or text">
        <Field label="Content" htmlFor={textId} hint={`${value.length} / ${MAX_CHARS} characters`}>
          <textarea
            id={textId}
            value={text}
            maxLength={MAX_CHARS}
            rows={3}
            onChange={(e) => edit(setText)(e.target.value)}
            placeholder="https://example.com"
            className="w-full resize-y rounded-lg border border-input bg-background p-3 text-base text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/30 sm:text-sm"
          />
        </Field>
      </ToolStep>

      <ToolStep number={2} title="Choose size and colours">
        <div className="grid gap-5 sm:grid-cols-2">
          <Segmented
            label="PNG size"
            value={size}
            onChange={edit(setSize)}
            options={[
              { value: '256', label: '256 px' },
              { value: '512', label: '512 px' },
              { value: '1024', label: '1024 px' },
            ]}
          />
          <Segmented
            label="Error correction"
            value={level}
            onChange={edit(setLevel)}
            options={[
              { value: 'L', label: 'Low' },
              { value: 'M', label: 'Medium' },
              { value: 'Q', label: 'High' },
              { value: 'H', label: 'Max' },
            ]}
          />
          <ColorField id={fgId} label="Code colour" value={fg} onChange={edit(setFg)} />
          <ColorField id={bgId} label="Background" value={bg} onChange={edit(setBg)} />
        </div>
        {lowContrast && (
          <StatusMessage tone="error">
            Low contrast: use a dark code colour on a light background so phones can scan it.
          </StatusMessage>
        )}
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
        <div className="flex flex-wrap gap-3">
          <PrimaryButton onClick={generate} disabled={!ready || busy} busy={busy}>
            {!busy && <Sparkles aria-hidden="true" className="size-4" />}
            {result ? 'Generate again' : 'Generate QR code'}
          </PrimaryButton>
        </div>
      </ToolStep>

      <ToolStep number={3} title="Preview and download">
        {result && url ? (
          <>
            <StatusMessage tone="success">
              QR code ready · {size} × {size} px PNG · {formatBytes(result.size)}. Test it with your phone camera.
            </StatusMessage>
            <div className="flex justify-center rounded-lg bg-muted p-4 sm:p-6">
              <div className="aspect-square w-full max-w-72 overflow-hidden rounded-lg border border-border shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`QR code for ${value.length > 60 ? `${value.slice(0, 60)}…` : value}`}
                  className="block size-full object-contain [image-rendering:pixelated]"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <PrimaryButton onClick={() => downloadBlob(result, 'qr-code.png')}>
                <Download aria-hidden="true" className="size-4" />
                Download PNG
              </PrimaryButton>
              <SecondaryButton onClick={() => setResult(null)}>
                <RotateCcw aria-hidden="true" className="size-4" />
                Edit
              </SecondaryButton>
            </div>
          </>
        ) : (
          <StatusMessage tone="info">
            Click <strong className="font-semibold">Generate QR code</strong> to preview it here before downloading.
          </StatusMessage>
        )}
      </ToolStep>
    </div>
  )
}

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <Field label={label} htmlFor={id}>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1"
        />
        <input
          aria-label={`${label} hex value`}
          value={value}
          readOnly
          className={`${inputClass} font-mono uppercase`}
        />
      </div>
    </Field>
  )
}
