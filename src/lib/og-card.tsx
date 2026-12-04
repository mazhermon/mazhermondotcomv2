import { ImageResponse } from 'next/og'

/** Shared social-share card (Open Graph + Twitter), so every route gets its
 *  own title on the same layout. Used by each route's opengraph-image.tsx. */
export const OG_SIZE = { width: 1200, height: 630 }

export function ogCard({
  section,
  title,
  line,
}: {
  section: string
  title: string
  line: string
}) {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#ecebe6',
        color: '#1a1814',
        padding: '80px',
        fontFamily: 'serif',
      }}
    >
      <div
        style={{
          fontSize: 28,
          letterSpacing: 6,
          textTransform: 'uppercase',
          color: '#5b5954',
        }}
      >
        {section}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 112, lineHeight: 1.02 }}>{title}</div>
        <div style={{ fontSize: 38, color: '#5b5954', marginTop: 28 }}>
          {line}
        </div>
      </div>
      <div style={{ fontSize: 26, letterSpacing: 4, color: '#5b5954' }}>
        mazhermon.com
      </div>
    </div>,
    { ...OG_SIZE },
  )
}
