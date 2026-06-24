'use client'

import { useState } from 'react'
import { useInView } from '@/lib/use-in-view'
import styles from './MusicEmbed.module.css'

/* ── MusicEmbed ────────────────────────────────────────────
   Renders a SoundCloud or Bandcamp player from a URL. We
   prefer Bandcamp when an album URL is supplied (richer art +
   tracklist); fall back to SoundCloud's player otherwise.
   No URL → render a placeholder card so the layout doesn't
   collapse for upcoming releases.                              */

interface MusicEmbedProps {
  /** Display title — used in the placeholder + iframe title. */
  title: string
  /** Display alias (e.g. "9cups"). */
  alias: string
  /** Bandcamp album URL (preferred when supplied). */
  bandcampUrl?: string
  /** Numeric Bandcamp ID + type — required to render the actual iframe. */
  bandcampEmbedId?: number
  bandcampEmbedType?: 'album' | 'track'
  /** SoundCloud track / set / user URL. */
  soundcloudUrl?: string
  /** Optional spotify URL (rendered as a button, not embedded — Spotify
   *  embeds require a track/album ID we don't store yet). */
  spotifyUrl?: string
  /** When true, render the tall sleeve-style Bandcamp embed instead of
   *  the horizontal slim player. Use for featured releases. */
  big?: boolean
  /** Background colour for the Bandcamp player (hex without #). The
   *  iframe is sandboxed so CSS variables don't reach it. */
  bandcampBgHex?: string
  /** Link colour for the Bandcamp player (hex without #). */
  bandcampLinkHex?: string
}

function soundcloudSrc(url: string, big = false): string {
  const params = new URLSearchParams({
    url,
    color: '%231a1814',
    auto_play: 'false',
    hide_related: 'true',
    show_comments: 'false',
    show_user: 'true',
    show_reposts: 'false',
    show_teaser: 'false',
    visual: big ? 'true' : 'false',
  })
  return `https://w.soundcloud.com/player/?${params.toString()}`
}

function bandcampSrc(
  id: number,
  type: 'album' | 'track',
  big = false,
  bgHex = 'ecebe6',
  linkHex = '1a1814',
): string {
  // Bandcamp's EmbeddedPlayer takes a numeric album= or track= identifier.
  // size=large renders the tall sleeve+tracklist; size=medium is a slim
  // single-row player for the catalogue rows.
  const size = big ? 'large' : 'medium'
  const artwork = big ? 'small' : 'none'
  return `https://bandcamp.com/EmbeddedPlayer/${type}=${id}/size=${size}/bgcol=${bgHex}/linkcol=${linkHex}/artwork=${artwork}/transparent=true/`
}

export default function MusicEmbed({
  title,
  alias,
  bandcampUrl,
  bandcampEmbedId,
  bandcampEmbedType,
  soundcloudUrl,
  spotifyUrl,
  big = false,
  bandcampBgHex,
  bandcampLinkHex,
}: MusicEmbedProps) {
  const bandcampEmbed =
    bandcampEmbedId && bandcampEmbedType
      ? bandcampSrc(
          bandcampEmbedId,
          bandcampEmbedType,
          big,
          bandcampBgHex,
          bandcampLinkHex,
        )
      : null
  const hasPlayer = Boolean(bandcampEmbed || soundcloudUrl)

  // Load the third-party iframe when the embed scrolls near the viewport —
  // players are ready to play without a click. The facade is the pre-load
  // placeholder; clicking it forces an immediate load (fallback / impatient
  // users). No third-party weight until the embed is within 300px of view.
  const [wrapRef, inView] = useInView<HTMLDivElement>({ rootMargin: '300px' })
  const [forced, setForced] = useState(false)
  const loaded = inView || forced
  if (hasPlayer) {
    const src = soundcloudUrl ? soundcloudSrc(soundcloudUrl, big) : bandcampEmbed!
    const allow = soundcloudUrl
      ? 'autoplay; encrypted-media'
      : 'encrypted-media; fullscreen'
    return (
      <div ref={wrapRef} className={`${styles.embed} ${big ? styles.big : ''}`}>
        {loaded ? (
          <iframe
            title={`${alias} — ${title}`}
            src={src}
            className={styles.iframe}
            loading="lazy"
            allow={allow}
          />
        ) : (
          <button
            type="button"
            className={styles.facade}
            onClick={() => setForced(true)}
            aria-label={`Load the player for ${title} by ${alias}`}
          >
            <span className={styles.facadeLabel}>{alias.toUpperCase()}</span>
            <span className={styles.facadeTitle}>{title}</span>
            <span className={styles.facadePlay} aria-hidden="true">
              ▶ Play
            </span>
          </button>
        )}
      </div>
    )
  }

  // No embeddable URL — show a placeholder with whatever links we have.
  return (
    <div className={`${styles.placeholder} ${big ? styles.big : ''}`}>
      <p className={styles.placeholderLabel}>{alias.toUpperCase()}</p>
      <p className={styles.placeholderTitle}>{title}</p>
      <div className={styles.placeholderLinks}>
        {bandcampUrl && (
          <a
            href={bandcampUrl}
            target="_blank"
            rel="noreferrer"
            className={styles.placeholderLink}
          >
            Bandcamp <span aria-hidden="true">{'↗'}</span>
          </a>
        )}
        {soundcloudUrl && (
          <a
            href={soundcloudUrl}
            target="_blank"
            rel="noreferrer"
            className={styles.placeholderLink}
          >
            SoundCloud <span aria-hidden="true">{'↗'}</span>
          </a>
        )}
        {spotifyUrl && (
          <a
            href={spotifyUrl}
            target="_blank"
            rel="noreferrer"
            className={styles.placeholderLink}
          >
            Spotify <span aria-hidden="true">{'↗'}</span>
          </a>
        )}
        {!hasPlayer && !spotifyUrl && (
          <span className={styles.placeholderSoon}>Links coming soon</span>
        )}
      </div>
    </div>
  )
}
