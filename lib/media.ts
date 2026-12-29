export type Region = { x: number; y: number; w: number; h: number }
export type EffectMode = 'blur' | 'pixelate' | 'black'

export const DEFAULT_REGION: Region = { x: 0.3, y: 0.3, w: 0.4, h: 0.3 }

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function baseName(filename: string) {
  const dot = filename.lastIndexOf('.')
  const name = dot > 0 ? filename.slice(0, dot) : filename
  return name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'file'
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function loadImageFromFile(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('This file could not be read as an image.'))
    }
    img.src = url
  })
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Your browser could not create the file.'))),
      type,
      quality,
    )
  })
}

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser does not support canvas drawing.')
  return { canvas, ctx }
}

let filterSupport: boolean | null = null
function supportsCanvasFilter() {
  if (filterSupport !== null) return filterSupport
  try {
    const ctx = document.createElement('canvas').getContext('2d')
    if (!ctx || !('filter' in ctx)) return (filterSupport = false)
    ctx.filter = 'blur(2px)'
    filterSupport = ctx.filter === 'blur(2px)'
  } catch {
    filterSupport = false
  }
  return filterSupport
}

export function regionToPixels(region: Region, width: number, height: number) {
  const x = Math.max(0, Math.round(region.x * width))
  const y = Math.max(0, Math.round(region.y * height))
  const w = Math.max(1, Math.min(width - x, Math.round(region.w * width)))
  const h = Math.max(1, Math.min(height - y, Math.round(region.h * height)))
  return { x, y, w, h }
}

/** Rewrites only the region of a canvas that already has `source` drawn on it. `strength` is 1–100. */
export function applyRegionEffect(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  width: number,
  height: number,
  region: Region,
  mode: EffectMode,
  strength: number,
  scratch: HTMLCanvasElement,
) {
  const r = regionToPixels(region, width, height)
  const base = Math.min(width, height)

  if (mode === 'black') {
    ctx.save()
    ctx.fillStyle = '#000'
    ctx.fillRect(r.x, r.y, r.w, r.h)
    ctx.restore()
    return
  }

  if (mode === 'pixelate') {
    const block = Math.max(3, Math.round((base * strength) / 100 / 8))
    const sw = Math.max(1, Math.round(r.w / block))
    const sh = Math.max(1, Math.round(r.h / block))
    scratch.width = sw
    scratch.height = sh
    const sctx = scratch.getContext('2d')!
    sctx.imageSmoothingEnabled = false
    sctx.drawImage(source, r.x, r.y, r.w, r.h, 0, 0, sw, sh)
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(scratch, 0, 0, sw, sh, r.x, r.y, r.w, r.h)
    ctx.restore()
    return
  }

  const radius = Math.max(2, (base * strength) / 100 / 12)
  if (supportsCanvasFilter()) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(r.x, r.y, r.w, r.h)
    ctx.clip()
    ctx.filter = `blur(${radius}px)`
    // Draw twice so strong blurs fully hide detail near the box edges.
    ctx.drawImage(source, 0, 0, width, height)
    ctx.drawImage(ctx.canvas, 0, 0)
    ctx.restore()
    return
  }

  // Fallback for browsers without canvas filters: smooth down/up sampling.
  const factor = Math.max(2, radius / 1.5)
  const sw = Math.max(1, Math.round(r.w / factor))
  const sh = Math.max(1, Math.round(r.h / factor))
  scratch.width = sw
  scratch.height = sh
  const sctx = scratch.getContext('2d')!
  sctx.imageSmoothingEnabled = true
  sctx.imageSmoothingQuality = 'high'
  sctx.drawImage(source, r.x, r.y, r.w, r.h, 0, 0, sw, sh)
  ctx.save()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(scratch, 0, 0, sw, sh, r.x, r.y, r.w, r.h)
  ctx.restore()
}
