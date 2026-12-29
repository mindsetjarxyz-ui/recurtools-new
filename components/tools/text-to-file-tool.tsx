'use client'

import { useId, useMemo, useState } from 'react'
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
import { downloadBlob, formatBytes } from '@/lib/media'

type Format = 'txt' | 'md' | 'html'
const MIME: Record<Format, string> = {
  txt: 'text/plain;charset=utf-8',
  md: 'text/markdown;charset=utf-8',
  html: 'text/html;charset=utf-8',
}
const MAX_CHARS = 1_000_000

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function toHtml(text: string, title: string) {
  const body = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `  <p>${escapeHtml(p).replace(/\n/g, '<br>\n  ')}</p>`)
    .join('\n')
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
</head>
<body>
${body}
</body>
</html>
`
}

function sanitizeName(name: string) {
  return name.trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\.(txt|md|html?)$/i, '') || 'my-text'
}

export function TextToFileTool() {
  const textId = useId()
  const nameId = useId()
  const [text, setText] = useState('')
  const [name, setName] = useState('my-text')
  const [format, setFormat] = useState<Format>('txt')
  const [result, setResult] = useState<{ blob: Blob; content: string; filename: string } | null>(null)

  const stats = useMemo(() => {
    const trimmed = text.trim()
    return {
      words: trimmed ? trimmed.split(/\s+/).length : 0,
      characters: [...text].length,
      noSpaces: [...text.replace(/\s/g, '')].length,
      lines: text ? text.split(/\r\n|\r|\n/).length : 0,
    }
  }, [text])

  const generate = () => {
    const base = sanitizeName(name)
    const content = format === 'html' ? toHtml(text, base) : text
    setResult({ blob: new Blob([content], { type: MIME[format] }), content, filename: `${base}.${format}` })
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolStep number={1} title="Paste or type your text">
        <label htmlFor={textId} className="sr-only">
          Your text
        </label>
        <textarea
          id={textId}
          value={text}
          maxLength={MAX_CHARS}
          onChange={(e) => {
            setText(e.target.value)
            setResult(null)
          }}
          rows={12}
          placeholder="Start typing or paste text here…"
          className="min-h-64 w-full resize-y rounded-lg border border-input bg-background p-3.5 font-mono text-sm leading-relaxed text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/30"
        />
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-live="polite">
          <Stat label="Words" value={stats.words} />
          <Stat label="Characters" value={stats.characters} />
          <Stat label="Without spaces" value={stats.noSpaces} />
          <Stat label="Lines" value={stats.lines} />
        </dl>
      </ToolStep>

      <ToolStep number={2} title="Choose file type and name">
        <div className="grid gap-5 sm:grid-cols-2">
          <Segmented
            label="File type"
            value={format}
            onChange={(v) => {
              setFormat(v)
              setResult(null)
            }}
            options={[
              { value: 'txt', label: 'TXT' },
              { value: 'md', label: 'Markdown' },
              { value: 'html', label: 'HTML' },
            ]}
          />
          <Field label="File name" htmlFor={nameId} hint={`Saved as ${sanitizeName(name)}.${format}`}>
            <input
              id={nameId}
              value={name}
              maxLength={80}
              onChange={(e) => {
                setName(e.target.value)
                setResult(null)
              }}
              className={inputClass}
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-3">
          <PrimaryButton onClick={generate} disabled={!text.trim()}>
            <Sparkles aria-hidden="true" className="size-4" />
            {result ? 'Generate again' : 'Generate file'}
          </PrimaryButton>
        </div>
        {!text.trim() && <p className="text-sm text-muted-foreground">Add some text above to continue.</p>}
      </ToolStep>

      <ToolStep number={3} title="Preview and download">
        {result ? (
          <>
            <StatusMessage tone="success">
              {result.filename} is ready · {formatBytes(result.blob.size)}
            </StatusMessage>
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-muted p-3.5 font-mono text-xs leading-relaxed text-foreground">
              {result.content}
            </pre>
            <div className="flex flex-wrap gap-3">
              <PrimaryButton onClick={() => downloadBlob(result.blob, result.filename)}>
                <Download aria-hidden="true" className="size-4" />
                Download {format.toUpperCase()}
              </PrimaryButton>
              <SecondaryButton onClick={() => setResult(null)}>
                <RotateCcw aria-hidden="true" className="size-4" />
                Edit text
              </SecondaryButton>
            </div>
          </>
        ) : (
          <StatusMessage tone="info">
            Click <strong className="font-semibold">Generate file</strong> to preview the exact file content before
            downloading.
          </StatusMessage>
        )}
      </ToolStep>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col rounded-lg bg-muted px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-heading text-lg font-semibold tabular-nums">{value.toLocaleString('en-US')}</dd>
    </div>
  )
}
