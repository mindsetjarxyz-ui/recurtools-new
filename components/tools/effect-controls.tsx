'use client'

import { RangeField, Segmented } from '@/components/tools/ui'
import type { EffectMode } from '@/lib/media'

const MODES: { value: EffectMode; label: string }[] = [
  { value: 'blur', label: 'Blur' },
  { value: 'pixelate', label: 'Pixelate' },
  { value: 'black', label: 'Black box' },
]

export function EffectControls({
  mode,
  strength,
  onModeChange,
  onStrengthChange,
  disabled,
}: {
  mode: EffectMode
  strength: number
  onModeChange: (mode: EffectMode) => void
  onStrengthChange: (value: number) => void
  disabled?: boolean
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Segmented label="Effect" value={mode} options={MODES} onChange={onModeChange} disabled={disabled} />
      <RangeField
        label="Strength"
        value={strength}
        min={10}
        max={100}
        onChange={onStrengthChange}
        format={(v) => (mode === 'black' ? 'Solid' : `${v}%`)}
        disabled={disabled || mode === 'black'}
      />
    </div>
  )
}
