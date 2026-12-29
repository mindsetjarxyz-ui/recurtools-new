import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-24 sm:px-6">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">This page does not exist</h1>
      <p className="leading-relaxed text-muted-foreground">The link may be old or mistyped. All tools are on the homepage.</p>
      <Link href="/" className={cn(buttonVariants(), 'h-11 px-5 text-base')}>
        Browse all tools
      </Link>
    </div>
  )
}
