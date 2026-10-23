import { ImageResponse } from 'next/og'

// Site-wide default social-share card (Open Graph + Twitter). Next emits the
// correct og:image / twitter:image tags and dimensions from this file.
export const alt = 'Maz Hermon — Digital creative, music maker, web developer'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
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
            fontSize: 26,
            letterSpacing: 8,
            textTransform: 'uppercase',
            color: '#5b5954',
          }}
        >
          Maz Hermon · 2026
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 128, lineHeight: 1, fontStyle: 'italic' }}>
            Maz Hermon
          </div>
          <div style={{ fontSize: 40, color: '#5b5954', marginTop: 24 }}>
            Web developer &amp; music maker — code, music, kids&apos; maths and drawing.
          </div>
        </div>
        <div
          style={{
            fontSize: 24,
            letterSpacing: 6,
            textTransform: 'uppercase',
            color: '#5b5954',
          }}
        >
          mazhermon.com
        </div>
      </div>
    ),
    { ...size },
  )
}
