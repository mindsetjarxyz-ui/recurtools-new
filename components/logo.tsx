import Link from 'next/link'
import { SITE_NAME } from '@/lib/site'

export function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 rounded-md font-heading text-lg font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        aria-hidden="true"
        className="grid size-7 grid-cols-2 gap-0.5 rounded-md bg-primary p-1.5"
      >
        <span className="rounded-[2px] bg-cat-video-soft" />
        <span className="rounded-[2px] bg-cat-image-soft" />
        <span className="rounded-[2px] bg-cat-pdf-soft" />
        <span className="rounded-[2px] bg-cat-text-soft" />
      </span>
      {SITE_NAME}
    </Link>
  )
}
