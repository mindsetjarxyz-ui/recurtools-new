import { ADS_ENABLED } from '@/lib/site'
import { cn } from '@/lib/utils'

/**
 * Reserved advertising placement. Renders nothing while ADS_ENABLED is false,
 * so it can never shift layout or block a tool at launch. Ads must always sit
 * outside the tool workflow (never between a result and its Download button).
 */
export function AdSlot({ id, className }: { id: string; className?: string }) {
  if (!ADS_ENABLED) return null
  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={id}
      className={cn('mx-auto min-h-24 w-full max-w-3xl', className)}
    />
  )
}
