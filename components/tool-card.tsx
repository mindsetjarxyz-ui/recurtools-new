import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { ToolIcon } from '@/components/tool-icon'
import { CATEGORY_STYLES } from '@/lib/category-styles'
import { getCategory, toolPath, type Tool } from '@/lib/tools'
import { cn } from '@/lib/utils'

export function ToolCard({ tool, headingLevel = 'h3' }: { tool: Tool; headingLevel?: 'h2' | 'h3' }) {
  const styles = CATEGORY_STYLES[tool.category]
  const Heading = headingLevel
  return (
    <Link
      href={toolPath(tool.slug)}
      className={cn(
        'group relative flex h-full flex-col gap-4 rounded-xl border border-border bg-card p-5 transition-colors focus-visible:outline-none focus-visible:ring-3',
        styles.ring,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <ToolIcon slug={tool.slug} category={tool.category} />
        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-xs font-medium',
            styles.soft,
            styles.text,
          )}
        >
          {getCategory(tool.category).label}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <Heading className="flex items-center gap-1 text-base font-semibold text-card-foreground">
          {tool.name}
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
          />
        </Heading>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{tool.summary}</p>
      </div>
    </Link>
  )
}
