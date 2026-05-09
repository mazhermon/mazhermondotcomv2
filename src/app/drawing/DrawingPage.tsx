'use client'

import { useMemo, useState } from 'react'
import PageShell from '@/components/projects/PageShell'
import CrossLinks from '@/components/projects/CrossLinks'
import { DRAWING_PROJECTS, type DrawingProject } from '@/lib/projects'
import styles from './DrawingPage.module.css'

const PIC = (seed: string, w: number, h = w) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`

function formatDate(d?: string) {
  if (!d) return ''
  const dt = new Date(d + 'T00:00:00Z')
  if (Number.isNaN(dt.getTime())) return ''
  return dt.toLocaleDateString('en-NZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

interface ZoomFrameProps {
  project: DrawingProject
  size?: 'tall' | 'square' | 'wide'
}

function ZoomFrame({ project, size = 'square' }: ZoomFrameProps) {
  const dims =
    size === 'tall' ? '480/640' : size === 'wide' ? '640/360' : '480/480'
  return (
    <figure className={`${styles.frame} ${styles[`frame-${size}`]}`}>
      <div className={styles.frameImg}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://picsum.photos/seed/${project.id}/${dims}`}
          alt=""
          loading="lazy"
        />
      </div>
      <figcaption className={styles.frameCap}>
        <span className={styles.frameTitle}>{project.title}</span>
        <span className={styles.frameMeta}>
          {project.medium}
          {project.size ? ` · ${project.size}` : ''}
          {project.date ? ` · ${formatDate(project.date)}` : ` · ${project.year}`}
        </span>
      </figcaption>
    </figure>
  )
}

export default function DrawingPage() {
  // Group by sketchbook series (most recent first).
  const series = useMemo(() => {
    const map = new Map<string, DrawingProject[]>()
    for (const p of DRAWING_PROJECTS) {
      const key = p.series ?? 'Loose pages'
      const arr = map.get(key) ?? []
      arr.push(p)
      map.set(key, arr)
    }
    const groups = Array.from(map.entries()).map(([title, items]) => ({
      title,
      items: items.sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '')).reverse(),
      latestDate:
        items
          .map((i) => i.date ?? `${i.year}-12-31`)
          .sort()
          .pop() ?? '',
    }))
    groups.sort((a, b) => b.latestDate.localeCompare(a.latestDate))
    return groups
  }, [])

  const featured = DRAWING_PROJECTS.find((p) => p.featured) ?? DRAWING_PROJECTS[0]

  const [hovered, setHovered] = useState<string | null>(null)
  const total = DRAWING_PROJECTS.length

  return (
    <PageShell themeClass={styles.theme}>
      {/* ── Hero ────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.heroEyebrow}>§ 04 — drawing</p>
          <h1 className={styles.heroTitle}>
            A <span className={styles.heroEm}>slow</span>, ongoing sketchbook.
          </h1>
          <p className={styles.heroLede}>
            Pen and paper, mostly. Filed in reverse chronological order — the
            early ones are not the good ones, but they’re still here.
          </p>
          <ul className={styles.heroStats}>
            <li>
              <span className={styles.heroStatNum}>{total}</span>
              <span className={styles.heroStatLabel}>filed pages</span>
            </li>
            <li>
              <span className={styles.heroStatNum}>{series.length}</span>
              <span className={styles.heroStatLabel}>sketchbooks</span>
            </li>
            <li>
              <span className={styles.heroStatNum}>{new Date().getFullYear() - 2018}</span>
              <span className={styles.heroStatLabel}>years rolling</span>
            </li>
          </ul>
        </div>
        <div className={styles.heroFeature} aria-hidden="true">
          <ZoomFrame project={featured} size="tall" />
        </div>
      </section>

      {/* ── Reverse-time index ──────────────────────── */}
      {series.map((group) => (
        <section
          key={group.title}
          className={styles.series}
          aria-labelledby={`series-${group.title}`}
        >
          <header className={styles.seriesHeader}>
            <span className={styles.seriesEyebrow}>Sketchbook</span>
            <h2 className={styles.seriesTitle} id={`series-${group.title}`}>
              {group.title}
            </h2>
            <span className={styles.seriesCount}>
              {group.items.length} {group.items.length === 1 ? 'page' : 'pages'}
            </span>
          </header>

          <ul
            className={`${styles.entryList}${hovered ? ` ${styles.entryListFocused}` : ''}`}
          >
            {group.items.map((p) => (
              <li
                key={p.id}
                className={`${styles.entry}${hovered === p.id ? ` ${styles.entryHovered}` : ''}`}
                onPointerEnter={() => setHovered(p.id)}
                onPointerLeave={() => setHovered((h) => (h === p.id ? null : h))}
              >
                <div className={styles.entryDate}>
                  {p.date ? (
                    <>
                      <strong>{new Date(p.date + 'T00:00:00Z').getUTCDate()}</strong>
                      <span>
                        {new Date(p.date + 'T00:00:00Z').toLocaleDateString('en-NZ', {
                          month: 'short',
                          year: '2-digit',
                        })}
                      </span>
                    </>
                  ) : (
                    <strong>{p.year}</strong>
                  )}
                </div>
                <div className={styles.entryFrame}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PIC(p.id, 720, 540)}
                    alt=""
                    loading="lazy"
                  />
                </div>
                <div className={styles.entryBody}>
                  <h3 className={styles.entryTitle}>{p.title}</h3>
                  <p className={styles.entrySummary}>{p.summary}</p>
                  <ul className={styles.entryMeta}>
                    <li>{p.medium}</li>
                    {p.size && <li>{p.size}</li>}
                    {p.tags.map((t) => (
                      <li key={t} className={styles.entryTag}>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {/* ── Closing field ──────────────────────────── */}
      <section className={styles.field}>
        <div className={styles.fieldInner}>
          <p className={styles.fieldEyebrow}>The wall</p>
          <h2 className={styles.fieldTitle}>Everything, all at once.</h2>
          <p className={styles.fieldNote}>
            Hover any frame for a closer look.
          </p>
          <ul className={styles.fieldGrid}>
            {DRAWING_PROJECTS.map((p, i) => (
              <li
                key={p.id}
                className={styles.fieldTile}
                style={{ transform: `rotate(${(i % 2 ? 1 : -1) * 1.5}deg)` }}
              >
                <ZoomFrame project={p} size={i % 3 === 0 ? 'tall' : 'square'} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CrossLinks current="drawing" />
    </PageShell>
  )
}
