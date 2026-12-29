import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/site'
import { TOOLS, toolPath } from '@/lib/tools'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-29')
  return [
    { url: absoluteUrl('/'), lastModified, changeFrequency: 'weekly', priority: 1 },
    ...TOOLS.map((tool) => ({
      url: absoluteUrl(toolPath(tool.slug)),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    ...['/privacy', '/terms', '/contact'].map((path) => ({
      url: absoluteUrl(path),
      lastModified,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
  ]
}
