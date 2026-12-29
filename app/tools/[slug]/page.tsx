import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronDown, ChevronRight, ShieldCheck } from 'lucide-react'
import { AdSlot } from '@/components/ad-slot'
import { JsonLd } from '@/components/json-ld'
import { ToolCard } from '@/components/tool-card'
import { ToolIcon } from '@/components/tool-icon'
import { ToolRenderer } from '@/components/tools/tool-renderer'
import { CATEGORY_STYLES } from '@/lib/category-styles'
import { SITE_NAME, absoluteUrl } from '@/lib/site'
import { TOOLS, getCategory, getTool, toolPath } from '@/lib/tools'
import { cn } from '@/lib/utils'

export const dynamicParams = false

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }))
}

export async function generateMetadata({ params }: PageProps<'/tools/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const tool = getTool(slug)
  if (!tool) return {}
  const path = toolPath(tool.slug)
  return {
    title: { absolute: `${tool.metaTitle} | ${SITE_NAME}` },
    description: tool.metaDescription,
    keywords: tool.keywords,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      url: absoluteUrl(path),
      title: tool.metaTitle,
      description: tool.metaDescription,
      siteName: SITE_NAME,
    },
    twitter: { card: 'summary_large_image', title: tool.metaTitle, description: tool.metaDescription },
  }
}

export default async function ToolPage({ params }: PageProps<'/tools/[slug]'>) {
  const { slug } = await params
  const tool = getTool(slug)
  if (!tool) notFound()

  const category = getCategory(tool.category)
  const styles = CATEGORY_STYLES[tool.category]
  const related = tool.related.map(getTool).filter((t) => t !== undefined)
  const url = absoluteUrl(toolPath(tool.slug))

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: tool.name,
            url,
            description: tool.metaDescription,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any (web browser)',
            browserRequirements: 'Requires JavaScript and a modern web browser',
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            publisher: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: tool.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
              { '@type': 'ListItem', position: 2, name: tool.name, item: url },
            ],
          },
        ]}
      />

      <div className="bg-linear-to-b from-hero-from/60 to-background">
        <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1 text-sm text-muted-foreground">
              <li className="flex items-center gap-1">
                <Link href="/" className="hover:text-foreground">
                  Home
                </Link>
                <ChevronRight aria-hidden="true" className="size-3.5" />
              </li>
              <li className="flex items-center gap-1">
                <Link href="/#tools" className="hover:text-foreground">
                  {category.label}
                </Link>
                <ChevronRight aria-hidden="true" className="size-3.5" />
              </li>
              <li aria-current="page" className="min-w-0 truncate text-foreground">
                {tool.name}
              </li>
            </ol>
          </nav>
          <div className="flex items-start gap-4">
            <ToolIcon slug={tool.slug} category={tool.category} size="lg" className="hidden sm:inline-flex" />
            <div className="flex min-w-0 flex-col gap-2">
              <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tool.h1}</h1>
              <p className="text-base leading-relaxed text-muted-foreground text-pretty">{tool.intro}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-medium">
            <span className={cn('rounded-full px-2.5 py-1', styles.soft, styles.text)}>{category.label}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-accent-foreground">
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              Processed in your browser
            </span>
            <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">Free · No sign-up</span>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-3xl flex-col gap-12 px-4 pb-16 sm:px-6">
        <ToolRenderer slug={tool.slug} />

        <AdSlot id={`tool-${tool.slug}`} />

        <section aria-labelledby="howto-heading" className="flex flex-col gap-4">
          <h2 id="howto-heading" className="text-xl font-semibold tracking-tight">
            How to use {tool.name}
          </h2>
          <ol className="flex flex-col gap-3">
            {tool.steps.map((step, index) => (
              <li key={step} className="flex items-center gap-3 text-sm leading-relaxed">
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted font-semibold tabular-nums"
                >
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="faq-heading" className="flex flex-col gap-4">
          <h2 id="faq-heading" className="text-xl font-semibold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="flex flex-col divide-y divide-border rounded-xl border border-border">
            {tool.faqs.map((faq) => (
              <details key={faq.question} className="group px-4 py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="pb-4 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="related-heading" className="flex flex-col gap-4">
          <h2 id="related-heading" className="text-xl font-semibold tracking-tight">
            Related tools
          </h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {related.map((t) => (
              <li key={t.slug}>
                <ToolCard tool={t} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
