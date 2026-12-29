'use client'

import { useRef } from 'react'
import type { Region } from '@/lib/media'
import { cn } from '@/lib/utils'

const MIN = 0.03
type Handle = 'nw' | 'ne' | 'sw' | 'se'
type DragState =
  | { kind: 'move'; startX: number; startY: number; origin: Region }
  | { kind: 'resize'; handle: Handle; origin: Region }
  | { kind: 'draw'; anchorX: number; anchorY: number }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

function normalise(r: Region): Region {
  const w = clamp(r.w, MIN, 1)
  const h = clamp(r.h, MIN, 1)
  return { x: clamp(r.x, 0, 1 - w), y: clamp(r.y, 0, 1 - h), w, h }
}

/**
 * Wraps a media element (img / video / canvas) sized by its own intrinsic aspect ratio
 * and overlays a draggable, resizable selection box in normalised (0–1) coordinates.
 */
export function RegionSelector({
  region,
  onChange,
  disabled,
  children,
}: {
  region: Region
  onChange: (region: Region) => void
  disabled?: boolean
  children: React.ReactNode
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const drag = useRef<DragState | null>(null)

  const pointer = (e: React.PointerEvent) => {
    const rect = containerRef.current!.getBoundingClientRect()
    return {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    }
  }

  const begin = (e: React.PointerEvent, state: DragState) => {
    if (disabled) return
    e.preventDefault()
    e.stopPropagation()
    containerRef.current?.setPointerCapture(e.pointerId)
    drag.current = state
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const state = drag.current
    if (!state) return
    const p = pointer(e)
    if (state.kind === 'move') {
      onChange(
        normalise({
          ...state.origin,
          x: state.origin.x + (p.x - state.startX),
          y: state.origin.y + (p.y - state.startY),
        }),
      )
    } else if (state.kind === 'draw') {
      const x = Math.min(state.anchorX, p.x)
      const y = Math.min(state.anchorY, p.y)
      onChange(
        normalise({
          x,
          y,
          w: Math.max(MIN, Math.abs(p.x - state.anchorX)),
          h: Math.max(MIN, Math.abs(p.y - state.anchorY)),
        }),
      )
    } else {
      const o = state.origin
      let left = o.x
      let top = o.y
      let right = o.x + o.w
      let bottom = o.y + o.h
      if (state.handle.includes('w')) left = Math.min(p.x, right - MIN)
      if (state.handle.includes('e')) right = Math.max(p.x, left + MIN)
      if (state.handle.includes('n')) top = Math.min(p.y, bottom - MIN)
      if (state.handle.includes('s')) bottom = Math.max(p.y, top + MIN)
      onChange(normalise({ x: left, y: top, w: right - left, h: bottom - top }))
    }
  }

  const end = (e: React.PointerEvent) => {
    if (!drag.current) return
    drag.current = null
    containerRef.current?.releasePointerCapture(e.pointerId)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    const step = e.altKey ? 0.002 : 0.01
    const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
    const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0
    if (!dx && !dy) return
    e.preventDefault()
    onChange(
      normalise(
        e.shiftKey
          ? { ...region, w: region.w + dx, h: region.h + dy }
          : { ...region, x: region.x + dx, y: region.y + dy },
      ),
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn('relative inline-block max-w-full touch-none select-none', !disabled && 'cursor-crosshair')}
      onPointerDown={(e) => {
        const p = pointer(e)
        begin(e, { kind: 'draw', anchorX: p.x, anchorY: p.y })
      }}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
    >
      {children}
      <div
        role="group"
        aria-roledescription="selection box"
        tabIndex={disabled ? -1 : 0}
        aria-label={`Area to hide: left ${Math.round(region.x * 100)}%, top ${Math.round(region.y * 100)}%, width ${Math.round(region.w * 100)}%, height ${Math.round(region.h * 100)}%. Drag to move, drag corners to resize. Arrow keys move it, Shift plus arrow keys resize it.`}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          const p = pointer(e)
          begin(e, { kind: 'move', startX: p.x, startY: p.y, origin: region })
        }}
        className={cn(
          'absolute rounded-sm border-2 border-dashed border-background bg-foreground/25 outline outline-1 outline-foreground/70 focus-visible:outline-3 focus-visible:outline-ring',
          !disabled && 'cursor-move',
        )}
        style={{
          left: `${region.x * 100}%`,
          top: `${region.y * 100}%`,
          width: `${region.w * 100}%`,
          height: `${region.h * 100}%`,
        }}
      >
        {!disabled &&
          (['nw', 'ne', 'sw', 'se'] as Handle[]).map((handle) => (
            <span
              key={handle}
              aria-hidden="true"
              onPointerDown={(e) => begin(e, { kind: 'resize', handle, origin: region })}
              className={cn(
                'absolute flex size-7 items-center justify-center',
                handle === 'nw' && '-left-3.5 -top-3.5 cursor-nwse-resize',
                handle === 'ne' && '-right-3.5 -top-3.5 cursor-nesw-resize',
                handle === 'sw' && '-bottom-3.5 -left-3.5 cursor-nesw-resize',
                handle === 'se' && '-bottom-3.5 -right-3.5 cursor-nwse-resize',
              )}
            >
              <span className="size-3.5 rounded-full border-2 border-foreground bg-background" />
            </span>
          ))}
      </div>
    </div>
  )
}
