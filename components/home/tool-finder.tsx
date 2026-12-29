'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { ToolCard } from '@/components/tool-card'
import { Button } from '@/components/ui/button'
import { CATEGORY_STYLES } from '@/lib/category-styles'
import { CATEGORIES, TOOLS, type CategoryId } from '@/lib/tools'
import { cn } from '@/lib/utils'

type Filter = CategoryId | 'all'

function matches(query: string, haystack: string) {
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term))
}

export function ToolFinder() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const deferredQuery = useDeferredValue(query)

  const results = useMemo(
    () =>
      TOOLS.filter((tool) => {
        if (filter !== 'all' && tool.category !== filter) return false
        const haystack = [tool.name, tool.summary, tool.category, ...tool.keywords].join(' ').toLowerCase()
        return matches(deferredQuery, haystack)
      }),
    [deferredQuery, filter],
  )

  const reset = () => {
    setQuery('')
    setFilter('all')
  }

  return (
    <>
      <section className="bg-linear-to-b from-hero-from to-hero-to">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 pb-14 pt-14 sm:px-6 sm:pt-20 md:pb-20">
          <p className="rounded-full bg-background/70 px-3 py-1 text-sm font-medium text-accent-foreground">
            No sign-up. No uploads. No watermark.
          </p>
          <h1 className="max-w-3xl font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-foreground text-balance sm:text-6xl">
            Free tools for everyday tasks.
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
            Upload, finish, download. Blur, convert and compress files right in your browser — they never
            leave your device.
          </p>

          <div role="search" className="w-full max-w-2xl">
            <label htmlFor="tool-search" className="sr-only">
              Search tools
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="tool-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools, e.g. “gif”, “pdf”, “blur”"
                autoComplete="off"
                aria-controls="tool-results"
                className="h-14 w-full rounded-xl border border-input bg-background pl-12 pr-12 text-base text-foreground shadow-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/30 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="tools" aria-labelledby="tools-heading" className="scroll-mt-16">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 id="tools-heading" className="text-2xl font-semibold tracking-tight">
              All tools
            </h2>
            <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
              <Chip active={filter === 'all'} onClick={() => setFilter('all')}>
                All
              </Chip>
              {CATEGORIES.map((category) => (
                <Chip
                  key={category.id}
                  active={filter === category.id}
                  onClick={() => setFilter(category.id)}
                  dotClass={CATEGORY_STYLES[category.id].solid}
                >
                  {category.label}
                </Chip>
              ))}
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {results.length} {results.length === 1 ? 'tool' : 'tools'} shown
          </p>

          {results.length > 0 ? (
            <ul id="tool-results" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((tool) => (
                <li key={tool.slug}>
                  <ToolCard tool={tool} />
                </li>
              ))}
            </ul>
          ) : (
            <div
              id="tool-results"
              className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-input px-6 py-14 text-center"
            >
              <p className="font-medium text-foreground">No tools match “{query.trim()}”</p>
              <p className="text-sm text-muted-foreground">Try a shorter word like “image” or “video”.</p>
              <Button variant="outline" className="h-10 px-4" onClick={reset}>
                Show all tools
              </Button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function Chip({
  active,
  onClick,
  children,
  dotClass,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  dotClass?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40',
        active
          ? 'border-foreground bg-foreground text-background'
          : 'border-border bg-background text-foreground hover:bg-muted',
      )}
    >
      {dotClass && <span aria-hidden="true" className={cn('size-2 rounded-full', dotClass)} />}
      {children}
    </button>
  )
}
