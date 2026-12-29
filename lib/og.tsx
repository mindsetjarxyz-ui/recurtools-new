import { ImageResponse } from 'next/og'

export const OG_SIZE = { width: 1200, height: 630 }

const CATEGORY_COLORS: Record<string, string> = {
  video: '#7c3aed',
  image: '#db2777',
  pdf: '#dc2626',
  text: '#2563eb',
}

export function renderOgImage({ title, eyebrow, category }: { title: string; eyebrow: string; category?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'linear-gradient(180deg, #d9f2e4 0%, #ffffff 100%)',
          color: '#14261d',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 700 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              background: '#1f7a55',
              display: 'flex',
              flexWrap: 'wrap',
              padding: 9,
              gap: 4,
            }}
          >
            {['#efe7ff', '#ffe4ef', '#ffe6e3', '#e3edff'].map((c) => (
              <div key={c} style={{ width: 15, height: 15, borderRadius: 3, background: c }} />
            ))}
          </div>
          RecurTools
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 28,
              fontWeight: 600,
              color: category ? CATEGORY_COLORS[category] : '#1f7a55',
            }}
          >
            {eyebrow}
          </div>
          <div style={{ display: 'flex', fontSize: 80, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            {title}
          </div>
        </div>
        <div style={{ display: 'flex', fontSize: 28, color: '#4b5d54' }}>
          Free · No sign-up · Files never leave your browser
        </div>
      </div>
    ),
    OG_SIZE,
  )
}
