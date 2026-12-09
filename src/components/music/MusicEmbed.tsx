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
  /**
   * 'view' (default): load the player when it scrolls near the viewport.
   * 'click': keep the light facade until pressed, then load + autoplay —
   * third-party players are heavy and loading one mid-scroll janks the page.
   */
  loadOn?: 'view' | 'click'
  /**
   * Facade look before the player loads. 'card' (default) names the
   * release; 'player' is a waveform + play button, for places where the
   * title is already shown just above.
   */
  facade?: 'card' | 'player'
  /**
   * With loadOn='view', how far ahead of the viewport to load the player
   * (an IntersectionObserver rootMargin). Default '300px'.
   */
  loadAhead?: string
}

/* Static, decorative waveform for the 'player' facade — deterministic so
   server and client render the same bars. */
const WAVE_BARS = Array.from({ length: 56 }, (_, i) => {
  const v =
    0.55 +
    0.3 * Math.sin(i * 0.45) * Math.cos(i * 0.13) +
    0.15 * Math.sin(i * 1.7)
  return Math.round(Math.min(1, Math.max(0.12, v)) * 100)
})

function soundcloudSrc(url: string, big = false, autoPlay = false): string {
  const params = new URLSearchParams({
    url,
    color: '%231a1814',
    auto_play: autoPlay ? 'true' : 'false',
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
  loadOn = 'view',
  facade = 'card',
  loadAhead = '300px',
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
  // users). No third-party weight until the embed is within `loadAhead`.
  const [wrapRef, inView] = useInView<HTMLDivElement>({
    rootMargin: loadAhead,
  })
  const [forced, setForced] = useState(false)
  const loaded = (loadOn === 'view' && inView) || forced
  if (hasPlayer) {
    const src = soundcloudUrl
      ? soundcloudSrc(soundcloudUrl, big, forced && loadOn === 'click')
      : bandcampEmbed!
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
            className={`${styles.facade} ${facade === 'player' ? styles.facadePlayer : ''}`}
            onClick={() => setForced(true)}
            // The plate facade's visible text ("9cups Catching a Feeling
            // Play") is already a good name; only the waveform player needs
            // one that starts with its visible "Play · SoundCloud".
            aria-label={
              facade === 'player'
                ? `Play · ${soundcloudUrl ? 'SoundCloud' : 'Bandcamp'}: ${title} by ${alias}`
                : undefined
            }
          >
            {facade === 'player' ? (
              <>
                <span className={styles.wave} aria-hidden="true">
                  {WAVE_BARS.map((h, i) => (
                    <span key={i} style={{ height: `${h}%` }} />
                  ))}
                </span>
                <span className={styles.playRow} aria-hidden="true">
                  <span className={styles.playCircle}>▶</span>
                  <span className={styles.facadePlay}>
                    Play · {soundcloudUrl ? 'SoundCloud' : 'Bandcamp'}
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className={styles.facadeLabel}>{alias}</span>
                <span className={styles.facadeTitle}>{title}</span>
                <span className={styles.facadePlay}>
                  <span aria-hidden="true">▶</span> Play
                </span>
              </>
            )}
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
