import { OG_SIZE, renderOgImage } from '@/lib/og'
import { TOOLS, getCategory, getTool } from '@/lib/tools'

export const alt = 'RecurTools tool'
export const size = OG_SIZE
export const contentType = 'image/png'

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const tool = getTool(slug)
  if (!tool) return renderOgImage({ title: 'RecurTools', eyebrow: 'Free tools' })
  return renderOgImage({ title: tool.name, eyebrow: getCategory(tool.category).label, category: tool.category })
}
