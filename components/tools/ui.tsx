'use client'

import { useId, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Info, Loader2, UploadCloud } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function ToolStep({
  number,
  title,
  description,
  action,
  children,
  className,
}: {
  number: number
  title: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  const headingId = useId()
  return (
    <section
      aria-labelledby={headingId}
      className={cn('flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-6', className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background"
          >
            {number}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 id={headingId} className="text-base font-semibold leading-6">
              <span className="sr-only">Step {number}: </span>
              {title}
            </h2>
            {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function FileDropzone({
  accept,
  multiple = false,
  onFiles,
  title,
  hint,
  compact = false,
}: {
  accept: string
  multiple?: boolean
  onFiles: (files: File[]) => void
  title: string
  hint: string
  compact?: boolean
}) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handle = (list: FileList | null) => {
    if (!list || list.length === 0) return
    const files = Array.from(list)
    onFiles(multiple ? files : files.slice(0, 1))
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        handle(e.dataTransfer.files)
      }}
      className={cn(
        'relative flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed text-center transition-colors',
        compact ? 'px-4 py-5' : 'px-4 py-10 sm:py-14',
        dragging ? 'border-primary bg-primary-soft' : 'border-input bg-muted hover:border-primary/60',
      )}
    >
      {!compact && <UploadCloud aria-hidden="true" className="size-8 text-primary" strokeWidth={1.5} />}
      <div className="flex flex-col gap-1">
        <label htmlFor={inputId} className="cursor-pointer font-medium text-foreground">
          <span className="text-primary underline underline-offset-4">{title}</span>
          <span className="hidden sm:inline"> or drag it here</span>
          <span className="absolute inset-0" aria-hidden="true" />
        </label>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => handle(e.target.files)}
        className="sr-only"
      />
    </div>
  )
}

type AlertTone = 'error' | 'info' | 'success'

export function StatusMessage({ tone, children }: { tone: AlertTone; children: React.ReactNode }) {
  const Icon = tone === 'error' ? AlertCircle : tone === 'success' ? CheckCircle2 : Info
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-lg px-3.5 py-3 text-sm leading-relaxed',
        tone === 'error' && 'bg-destructive-soft text-destructive',
        tone === 'success' && 'bg-success-soft text-success',
        tone === 'info' && 'bg-muted text-muted-foreground',
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100)
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 text-foreground">
          <Loader2 aria-hidden="true" className="size-4 animate-spin text-primary" />
          {label}
        </span>
        <span className="tabular-nums text-muted-foreground">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function PrimaryButton({
  className,
  busy,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { busy?: boolean }) {
  return (
    <Button className={cn('h-11 gap-2 px-5 text-base', className)} {...props}>
      {busy && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
      {children}
    </Button>
  )
}

export function SecondaryButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return <Button variant="outline" className={cn('h-11 gap-2 px-4 text-sm', className)} {...props} />
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string
  htmlFor?: string
  hint?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  )
}

export const inputClass =
  'h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/30 disabled:opacity-60 sm:text-sm'

export function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v) => String(v),
  disabled,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  format?: (value: number) => string
  disabled?: boolean
}) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        <output htmlFor={id} className="text-sm tabular-nums text-muted-foreground">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-6 w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
      />
    </div>
  )
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  disabled?: boolean
}) {
  const name = useId()
  return (
    <fieldset className="flex min-w-0 flex-col gap-2" disabled={disabled}>
      <legend className="mb-2 text-sm font-medium text-foreground">{label}</legend>
      <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-md px-3 text-sm font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/40',
              value === option.value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function SelectedFile({
  name,
  detail,
  onReset,
  disabled,
}: {
  name: string
  detail: string
  onReset: () => void
  disabled?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3.5 py-3">
      <div className="flex min-w-0 flex-col">
        <p className="truncate text-sm font-medium text-foreground" title={name}>
          {name}
        </p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      <Button variant="outline" className="h-9 shrink-0 px-3" onClick={onReset} disabled={disabled}>
        Change file
      </Button>
    </div>
  )
}

export function MediaFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'flex w-full min-w-0 items-center justify-center overflow-hidden rounded-lg bg-[repeating-conic-gradient(var(--muted)_0_25%,var(--background)_0_50%)] bg-size-[20px_20px] p-2 sm:p-4',
        className,
      )}
    >
      {children}
    </div>
  )
}
