'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Region } from '@/lib/media'
import { cn } from '@/lib/utils'

const MIN = 0.03
const HANDLE_HIT = 40
type Handle = 'nw' | 'ne' | 'sw' | 'se'
type DragState =
  | { pointerId: number; kind: 'move'; startX: number; startY: number; origin: Region }
  | { pointerId: number; kind: 'resize'; handle: Handle; origin: Region }
  | { pointerId: number; kind: 'draw'; anchorX: number; anchorY: number }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

function normalise(r: Region): Region {
  const w = clamp(r.w, MIN, 1)
  const h = clamp(r.h, MIN, 1)
  return { x: clamp(r.x, 0, 1 - w), y: clamp(r.y, 0, 1 - h), w, h }
}

/**
 * Wraps a media element (img / video / canvas) sized by its own intrinsic aspect ratio
 * and overlays a draggable, resizable selection box in normalised (0–1) coordinates.
 * Mouse and touch are both handled with Pointer Events.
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
  const [dragging, setDragging] = useState<'move' | 'resize' | 'draw' | null>(null)

  const pointer = useCallback((clientX: number, clientY: number) => {
    const rect = containerRef.current!.getBoundingClientRect()
    return {
      x: clamp((clientX - rect.left) / rect.width, 0, 1),
      y: clamp((clientY - rect.top) / rect.height, 0, 1),
    }
  }, [])

  const begin = useCallback(
    (e: React.PointerEvent, state: DragState) => {
      if (disabled) return
      if (e.pointerType === 'mouse' && e.button !== 0) return
      e.preventDefault()
      e.stopPropagation()
      // Capture on the container so one set of move/up handlers covers box, handles and drawing.
      try {
        containerRef.current?.setPointerCapture(e.pointerId)
      } catch {
        // Some browsers reject capture for pointers that are no longer active; the drag still works inside the frame.
      }
      drag.current = state
      setDragging(state.kind)
    },
    [disabled],
  )

  const update = useCallback(
    (state: DragState, p: { x: number; y: number }) => {
      if (state.kind === 'move') {
        onChange(
          normalise({
            ...state.origin,
            x: state.origin.x + (p.x - state.startX),
            y: state.origin.y + (p.y - state.startY),
          }),
        )
      } else if (state.kind === 'draw') {
        onChange(
          normalise({
            x: Math.min(state.anchorX, p.x),
            y: Math.min(state.anchorY, p.y),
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
    },
    [onChange],
  )

  const finish = useCallback((pointerId: number) => {
    if (!drag.current || drag.current.pointerId !== pointerId) return
    drag.current = null
    setDragging(null)
    try {
      if (containerRef.current?.hasPointerCapture(pointerId)) {
        containerRef.current.releasePointerCapture(pointerId)
      }
    } catch {
      // Capture may already have been released by the browser.
    }
  }, [])

  // Window-level fallback for browsers where capture is unavailable or a touch gesture is cancelled.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const state = drag.current
      if (!state || state.pointerId !== e.pointerId) return
      if (containerRef.current?.hasPointerCapture(e.pointerId)) return
      update(state, pointer(e.clientX, e.clientY))
    }
    const onEnd = (e: PointerEvent) => finish(e.pointerId)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onEnd)
    window.addEventListener('pointercancel', onEnd)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
    }
  }, [pointer, update, finish])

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
      data-dragging={dragging ?? undefined}
      className={cn(
        'relative inline-block max-w-full touch-none select-none [&_*]:touch-none',
        !disabled && 'cursor-crosshair',
        !disabled && dragging && 'cursor-grabbing',
      )}
      onPointerDown={(e) => {
        // Ignore the second finger while a drag is already in progress.
        if (drag.current) return
        const p = pointer(e.clientX, e.clientY)
        begin(e, { pointerId: e.pointerId, kind: 'draw', anchorX: p.x, anchorY: p.y })
      }}
      onPointerMove={(e) => {
        const state = drag.current
        if (!state || state.pointerId !== e.pointerId) return
        update(state, pointer(e.clientX, e.clientY))
      }}
      onPointerUp={(e) => finish(e.pointerId)}
      onPointerCancel={(e) => finish(e.pointerId)}
      onLostPointerCapture={(e) => finish(e.pointerId)}
    >
      <div className="pointer-events-none">
        {children}
      </div>
      <div
        role="group"
        aria-roledescription="selection box"
        tabIndex={disabled ? -1 : 0}
        aria-label={`Area to hide: left ${Math.round(region.x * 100)}%, top ${Math.round(region.y * 100)}%, width ${Math.round(region.w * 100)}%, height ${Math.round(region.h * 100)}%. Drag to move, drag corners to resize. Arrow keys move it, Shift plus arrow keys resize it.`}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          if (drag.current) return
          const p = pointer(e.clientX, e.clientY)
          begin(e, { pointerId: e.pointerId, kind: 'move', startX: p.x, startY: p.y, origin: region })
        }}
        className={cn(
          'absolute touch-none rounded-sm border-2 border-dashed border-background bg-foreground/25 outline outline-1 outline-foreground/70 focus-visible:outline-3 focus-visible:outline-ring',
          !disabled && (dragging === 'move' ? 'cursor-grabbing' : 'cursor-move'),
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
              data-handle={handle}
              onPointerDown={(e) => {
                if (drag.current) return
                begin(e, { pointerId: e.pointerId, kind: 'resize', handle, origin: region })
              }}
              className={cn(
                'absolute touch-none',
                handle === 'nw' && 'cursor-nwse-resize',
                handle === 'ne' && 'cursor-nesw-resize',
                handle === 'sw' && 'cursor-nesw-resize',
                handle === 'se' && 'cursor-nwse-resize',
              )}
              style={{
                width: HANDLE_HIT,
                height: HANDLE_HIT,
                left: handle.includes('w') ? -HANDLE_HIT / 2 : undefined,
                right: handle.includes('e') ? -HANDLE_HIT / 2 : undefined,
                top: handle.includes('n') ? -HANDLE_HIT / 2 : undefined,
                bottom: handle.includes('s') ? -HANDLE_HIT / 2 : undefined,
              }}
            >
              <span className="pointer-events-none absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground bg-background shadow-sm" />
            </span>
          ))}
      </div>
    </div>
  )
}
