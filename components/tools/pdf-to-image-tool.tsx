'use client'

import { useRef, useState } from 'react'
import { Download, RotateCcw, Sparkles, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  FileDropzone,
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
  SelectedFile,
  Segmented,
  StatusMessage,
  ToolStep,
} from '@/components/tools/ui'
import { baseName, canvasToBlob, createCanvas, downloadBlob, formatBytes } from '@/lib/media'
import { useObjectUrl } from '@/lib/use-object-url'

type Scale = '1' | '2' | '3'
type PageResult = { page: number; blob: Blob; width: number; height: number }
const MAX_PIXELS = 16_000_000

export function PdfToImageTool() {
  const [file, setFile] = useState<File | null>(null)
  const [scale, setScale] = useState<Scale>('2')
  const [progress, setProgress] = useState<number | null>(null)
  const [pages, setPages] = useState<PageResult[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const cancelRef = useRef(false)
  const busy = progress !== null

  const onFiles = ([next]: File[]) => {
    setError(null)
    setPages(null)
    if (next.type !== 'application/pdf' && !next.name.toLowerCase().endsWith('.pdf')) {
      setError('Please choose a PDF file.')
      return
    }
    setFile(next)
  }

  const reset = () => {
    cancelRef.current = true
    setFile(null)
    setPages(null)
    setError(null)
  }

  const convert = async () => {
    if (!file) return
    cancelRef.current = false
    setError(null)
    setPages(null)
    setProgress(0)
    try {
      const pdfjs = await import('pdfjs-dist')
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
      const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
      const doc = await task.promise
      const out: PageResult[] = []
      for (let n = 1; n <= doc.numPages; n++) {
        if (cancelRef.current) break
        const page = await doc.getPage(n)
        let viewport = page.getViewport({ scale: Number(scale) })
        const area = viewport.width * viewport.height
        if (area > MAX_PIXELS) viewport = page.getViewport({ scale: Number(scale) * Math.sqrt(MAX_PIXELS / area) })
        const { canvas, ctx } = createCanvas(viewport.width, viewport.height)
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        await page.render({ canvas, canvasContext: ctx, viewport }).promise
        out.push({ page: n, blob: await canvasToBlob(canvas, 'image/png'), width: canvas.width, height: canvas.height })
        page.cleanup()
        setProgress(n / doc.numPages)
      }
      await task.destroy()
      if (!cancelRef.current) setPages(out)
    } catch (e) {
      const err = e as Error
      if (err.name === 'PasswordException') {
        setError('This PDF is password-protected. Unlock it in your PDF reader first, then try again.')
      } else if (err.name === 'InvalidPDFException') {
        setError('This file does not look like a valid PDF.')
      } else {
        setError(err.message || 'Could not read this PDF.')
      }
    } finally {
      setProgress(null)
    }
  }

  const name = file ? baseName(file.name) : 'document'

  const downloadAll = async () => {
    if (!pages) return
    for (const p of pages) {
      downloadBlob(p.blob, `${name}-page-${p.page}.png`)
      await new Promise((r) => setTimeout(r, 350))
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolStep number={1} title="Upload a PDF">
        {file ? (
          <SelectedFile name={file.name} detail={formatBytes(file.size)} onReset={reset} disabled={busy} />
        ) : (
          <FileDropzone accept="application/pdf,.pdf" onFiles={onFiles} title="Choose a PDF" hint="Any PDF without a password" />
        )}
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
      </ToolStep>

      {file && (
        <ToolStep number={2} title="Choose resolution">
          <Segmented
            label="Image resolution"
            value={scale}
            onChange={(v) => {
              setScale(v)
              setPages(null)
            }}
            options={[
              { value: '1', label: 'Standard 1×' },
              { value: '2', label: 'High 2×' },
              { value: '3', label: 'Print 3×' },
            ]}
            disabled={busy}
          />
          {busy ? (
            <div className="flex flex-col gap-3">
              <ProgressBar value={progress ?? 0} label="Converting pages…" />
              <div>
                <SecondaryButton
                  onClick={() => {
                    cancelRef.current = true
                  }}
                >
                  <Square aria-hidden="true" className="size-4" />
                  Cancel
                </SecondaryButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <PrimaryButton onClick={convert}>
                <Sparkles aria-hidden="true" className="size-4" />
                {pages ? 'Convert again' : 'Convert to PNG'}
              </PrimaryButton>
            </div>
          )}
        </ToolStep>
      )}

      {file && (
        <ToolStep
          number={3}
          title="Preview and download"
          action={
            pages && pages.length > 1 ? (
              <SecondaryButton onClick={downloadAll} className="h-9">
                <Download aria-hidden="true" className="size-4" />
                Download all ({pages.length})
              </SecondaryButton>
            ) : null
          }
        >
          {pages ? (
            <>
              <StatusMessage tone="success">
                {pages.length} {pages.length === 1 ? 'page' : 'pages'} converted to PNG.
              </StatusMessage>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {pages.map((p) => (
                  <PageCard key={p.page} result={p} filename={`${name}-page-${p.page}.png`} />
                ))}
              </ul>
              <div>
                <SecondaryButton onClick={reset}>
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Convert another PDF
                </SecondaryButton>
              </div>
            </>
          ) : (
            <StatusMessage tone="info">
              Click <strong className="font-semibold">Convert to PNG</strong>. Every page appears here with its own
              download button.
            </StatusMessage>
          )}
        </ToolStep>
      )}
    </div>
  )
}

function PageCard({ result, filename }: { result: PageResult; filename: string }) {
  const url = useObjectUrl(result.blob)
  return (
    <li className="flex min-w-0 flex-col gap-2 rounded-lg border border-border p-2">
      <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded bg-muted">
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`Page ${result.page}`} className="max-h-full max-w-full object-contain" />
        )}
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-medium">Page {result.page}</span>
          <span className="truncate text-xs text-muted-foreground">{formatBytes(result.blob.size)}</span>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="size-9 shrink-0"
          aria-label={`Download page ${result.page}`}
          onClick={() => downloadBlob(result.blob, filename)}
        >
          <Download className="size-4" />
        </Button>
      </div>
    </li>
  )
}
