import { Download, Settings2, ShieldCheck, Upload } from 'lucide-react'
import { AdSlot } from '@/components/ad-slot'
import { ToolFinder } from '@/components/home/tool-finder'
import { JsonLd } from '@/components/json-ld'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site'
import { TOOLS, toolPath } from '@/lib/tools'

const FLOW = [
  { icon: Upload, title: 'Upload', body: 'Drop in a file or paste text. It stays on your device.' },
  { icon: Settings2, title: 'Finish', body: 'Adjust a few clear settings, then run the tool and check the preview.' },
  { icon: Download, title: 'Download', body: 'Happy with the result? Save it. No account, no watermark.' },
]

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE_NAME,
            url: SITE_URL,
            description: SITE_DESCRIPTION,
            inLanguage: 'en',
          },
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            itemListElement: TOOLS.map((tool, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: tool.name,
              url: absoluteUrl(toolPath(tool.slug)),
            })),
          },
        ]}
      />
      <ToolFinder />

      <AdSlot id="home-mid" className="px-4" />

      <section aria-labelledby="how-heading" className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 sm:px-6">
          <h2 id="how-heading" className="text-2xl font-semibold tracking-tight">
            How every tool works
          </h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {FLOW.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
                >
                  <step.icon className="size-5" strokeWidth={1.75} />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold">
                    <span className="sr-only">Step {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="privacy-heading" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="flex flex-col gap-4 rounded-2xl bg-primary-soft p-6 sm:flex-row sm:items-center sm:p-8">
          <ShieldCheck className="size-8 shrink-0 text-primary" strokeWidth={1.5} aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h2 id="privacy-heading" className="text-lg font-semibold">
              Your files never leave your device
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Every tool runs on technology built into your browser. There is no upload step, no server copy
              and nothing to delete afterwards — closing the tab clears everything.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
