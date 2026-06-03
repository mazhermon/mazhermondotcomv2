'use client'

import { useRef, useState, useCallback } from 'react'
import MazFace from '@/components/face/MazFace'
import MoodLockup from '@/components/shared/MoodLockup'
import MoodWord from '@/components/shared/MoodWord'
import MoodControls, { type FaceView } from '@/components/shared/MoodControls'
import type { Mood } from '@/lib/types'
import styles from './page.module.css'

type Layout =
  | 'monolithSlab'
  | 'monolithSlabFoot'
  | 'monolithSlabRows'
  | 'monolithSlabInline'
  | 'monolithPortrait'
  | 'monolithBanner'
  | 'manifestoRed'
  | 'manifestoHazard'
  | 'manifestoOverlay'

function VariantState({
  variantClass,
  variantLabel,
  variantNote,
  layout,
}: {
  variantClass: string
  variantLabel: string
  variantNote: string
  layout: Layout
}) {
  const [mood, setMood] = useState<Mood>('happy')
  const [colourIndex, setColourIndex] = useState(0)
  const [flipKey, setFlipKey] = useState(0)
  const [view, setView] = useState<FaceView>('sketch')
  const heroRef = useRef<HTMLElement>(null)

  const handleMoodChange = useCallback((next: Mood) => setMood(next), [])
  const handleSchemeChange = useCallback((i: number) => {
    setColourIndex(i)
    setFlipKey((k) => k + 1)
  }, [])
  const handleMoodPreset = useCallback((next: Mood) => {
    setMood(next)
    setFlipKey((k) => k + 1)
  }, [])
  const playNote = useCallback(() => {}, [])

  const face = (
    <div className={styles.faceCage} data-view={view}>
      {view === 'sketch' && (
        <MazFace
          heroRef={heroRef}
          mood={mood}
          colourIndex={colourIndex}
          flipKey={flipKey}
          onMoodChange={handleMoodChange}
          onSchemeChange={handleSchemeChange}
          playNote={playNote}
        />
      )}
    </div>
  )

  const controls = (
    <MoodControls
      mood={mood}
      view={view}
      onMoodPresetSelect={handleMoodPreset}
      onViewChange={setView}
    />
  )

  return (
    <section
      ref={heroRef}
      className={`${styles.proto} ${variantClass}`}
      aria-label={variantLabel}
    >
      <p className={styles.protoLabel}>{variantLabel}</p>

      {/* ── MONOLITH / SLAB — balanced grid, ink type dominates ── */}
      {layout === 'monolithSlab' && (
        <div className={styles.slabStage}>
          <div className={styles.slabFaceCell}>{face}</div>
          <div className={styles.slabTypeCell}>
            <p className={styles.slabEyebrow}>MAZMATICS — A WORKSHOP</p>
            <h2 className={styles.slabTitle}>
              MAZ
              <br />
              HERMON
            </h2>
            <div className={styles.slabBlock}>
              <MoodLockup />
            </div>
            <div className={styles.slabBlock}>
              <MoodWord mood={mood} playNote={playNote} />
            </div>
            <div className={styles.slabBlock}>{controls}</div>
            <p className={styles.slabMood}>
              CURRENT MOOD&nbsp;/&nbsp;
              <span className={styles.slabMoodValue}>
                {mood.toUpperCase()}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* ── MONOLITH / SLAB-FOOT — title up top, mood promoted to its
              own row, metadata in a 2-up foot bar beneath ── */}
      {layout === 'monolithSlabFoot' && (
        <div className={styles.slabStage}>
          <div className={styles.slabFaceCell}>{face}</div>
          <div className={styles.footTypeCell}>
            <p className={styles.slabEyebrow}>MAZMATICS — A WORKSHOP</p>
            <h2 className={styles.footTitle}>
              MAZ
              <br />
              HERMON
            </h2>
            <div className={styles.footMoodRow}>
              <p className={styles.footCellLabel}>MOOD</p>
              <MoodWord mood={mood} playNote={playNote} />
            </div>
            <div className={styles.footRow}>
              <div className={styles.footCell}>
                <p className={styles.footCellLabel}>QUOTE</p>
                <MoodLockup hideBody />
              </div>
              <div className={styles.footCell}>
                <p className={styles.footCellLabel}>PRESET</p>
                {controls}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MONOLITH / SLAB-ROWS — compressed title + label/value rows ── */}
      {layout === 'monolithSlabRows' && (
        <div className={styles.slabStage}>
          <div className={styles.slabFaceCell}>{face}</div>
          <div className={styles.rowsTypeCell}>
            <p className={styles.slabEyebrow}>MAZMATICS — A WORKSHOP</p>
            <h2 className={styles.rowsTitle}>Maz Hermon.</h2>
            <dl className={styles.rowsTable}>
              <dt>QUOTE</dt>
              <dd>
                <MoodLockup hideBody />
              </dd>
              <dt>MOOD</dt>
              <dd>
                <MoodWord mood={mood} playNote={playNote} />
              </dd>
              <dt>PRESET</dt>
              <dd>{controls}</dd>
              <dt>STATE</dt>
              <dd className={styles.rowsState}>{mood.toUpperCase()}</dd>
            </dl>
          </div>
        </div>
      )}

      {/* ── MONOLITH / SLAB-INLINE — title + mood inline, tight blocks ── */}
      {layout === 'monolithSlabInline' && (
        <div className={styles.slabStage}>
          <div className={styles.slabFaceCell}>{face}</div>
          <div className={styles.inlineTypeCell}>
            <p className={styles.slabEyebrow}>MAZMATICS — A WORKSHOP</p>
            <header className={styles.inlineHeader}>
              <h2 className={styles.inlineTitle}>MAZ&nbsp;HERMON</h2>
              <p className={styles.inlineMood}>
                <span className={styles.inlineMoodLabel}>MOOD</span>
                <span className={styles.inlineMoodValue}>
                  {mood.toUpperCase()}
                </span>
              </p>
            </header>
            <div className={styles.inlineBlock}>
              <MoodLockup />
            </div>
            <div className={styles.inlineBlock}>
              <MoodWord mood={mood} playNote={playNote} />
            </div>
            <div className={styles.inlineBlock}>{controls}</div>
          </div>
        </div>
      )}

      {/* ── MONOLITH / PORTRAIT — face hero, type small in corner ── */}
      {layout === 'monolithPortrait' && (
        <div className={styles.portraitStage}>
          <div className={styles.portraitFaceCell}>{face}</div>
          <aside className={styles.portraitCorner}>
            <p className={styles.portraitEyebrow}>§ 01 / FRONT-END</p>
            <h2 className={styles.portraitName}>
              Maz
              <br />
              Hermon.
            </h2>
            <p className={styles.portraitMood}>
              MOOD&nbsp;/&nbsp;<strong>{mood.toUpperCase()}</strong>
            </p>
          </aside>
          <div className={styles.portraitFootRow}>
            <div className={styles.portraitFootCell}>
              <MoodLockup />
            </div>
            <div className={styles.portraitFootCell}>
              <MoodWord mood={mood} playNote={playNote} />
            </div>
            <div className={styles.portraitFootCell}>{controls}</div>
          </div>
        </div>
      )}

      {/* ── MONOLITH / BANNER — huge banner title spans the page ── */}
      {layout === 'monolithBanner' && (
        <div className={styles.bannerStage}>
          <p className={styles.bannerEyebrow}>
            MAZ HERMON / FRONT-END / AUCKLAND
          </p>
          <h2 className={styles.bannerTitle}>MAZ&nbsp;HERMON</h2>
          <div className={styles.bannerFaceCell}>{face}</div>
          <div className={styles.bannerFootRow}>
            <div className={styles.bannerFootCell}>
              <MoodLockup />
            </div>
            <div className={styles.bannerFootCell}>
              <MoodWord mood={mood} playNote={playNote} />
            </div>
            <div className={styles.bannerFootCell}>{controls}</div>
          </div>
        </div>
      )}

      {/* ── MANIFESTO / RED — hot red on ink+bone, claim type ── */}
      {layout === 'manifestoRed' && (
        <div className={styles.manifestoStage}>
          <div className={styles.manifestoFaceCell}>
            {face}
            <span className={styles.manifestoFaceStamp}>
              SUBJ&#x2F;001 · MAZ
            </span>
          </div>
          <div className={styles.manifestoTypeCell}>
            <p className={styles.manifestoNumber}>04A / MANIFESTO</p>
            <h2 className={styles.manifestoTitle}>
              I&nbsp;build <em>useful</em>
              <br />
              and <em>strange</em>
              <br />
              things for
              <br />
              the web.
            </h2>
            <ol className={styles.manifestoList}>
              <li>Code — TypeScript, React, GSAP</li>
              <li>Sound — Tone.js, WebAudio</li>
              <li>Drawing — pen, paper, scanner</li>
              <li>Maths — for kids, mostly</li>
            </ol>
            <div className={styles.manifestoBlock}>
              <MoodLockup />
            </div>
            <div className={styles.manifestoBlock}>
              <MoodWord mood={mood} playNote={playNote} />
            </div>
            <div className={styles.manifestoBlock}>{controls}</div>
          </div>
        </div>
      )}

      {/* ── MANIFESTO / HAZARD — caution-yellow accent + diagonals ── */}
      {layout === 'manifestoHazard' && (
        <div className={styles.hazardStage}>
          <div className={styles.hazardTape} aria-hidden="true" />
          <div className={styles.hazardFaceCell}>
            {face}
            <span className={styles.hazardStamp}>SUBJ&#x2F;001 — MAZ</span>
          </div>
          <div className={styles.hazardTypeCell}>
            <p className={styles.hazardNumber}>04B / HAZARD</p>
            <h2 className={styles.hazardTitle}>
              DO NOT
              <br />
              USE WITHOUT
              <br />
              <span className={styles.hazardTitleAlt}>SUPERVISION.</span>
            </h2>
            <ul className={styles.hazardList}>
              <li>
                <span className={styles.hazardListMark}>★</span> Front-end
                engineering
              </li>
              <li>
                <span className={styles.hazardListMark}>★</span> Interactive web
                / live audio
              </li>
              <li>
                <span className={styles.hazardListMark}>★</span> Drawing,
                printing, mucking about
              </li>
            </ul>
            <div className={styles.hazardBlock}>
              <MoodLockup />
            </div>
            <div className={styles.hazardBlock}>
              <MoodWord mood={mood} playNote={playNote} />
            </div>
            <div className={styles.hazardBlock}>{controls}</div>
          </div>
        </div>
      )}

      {/* ── MANIFESTO / OVERLAY — face full-bleed, red claim bands ── */}
      {layout === 'manifestoOverlay' && (
        <div className={styles.overlayStage}>
          <div className={styles.overlayFaceCell}>
            {face}
            <div className={styles.overlayBands} aria-hidden="true">
              <span className={styles.overlayBand}>I BUILD STRANGE</span>
              <span className={styles.overlayBand}>USEFUL THINGS</span>
              <span className={styles.overlayBand}>FOR THE WEB.</span>
            </div>
          </div>
          <div className={styles.overlayMeta}>
            <p className={styles.overlayMetaLabel}>04C / OVERLAY</p>
            <ol className={styles.overlayList}>
              <li>Code</li>
              <li>Sound</li>
              <li>Drawing</li>
              <li>Maths</li>
            </ol>
          </div>
          <div className={styles.overlayFootRow}>
            <div className={styles.overlayFootCell}>
              <MoodLockup />
            </div>
            <div className={styles.overlayFootCell}>
              <MoodWord mood={mood} playNote={playNote} />
            </div>
            <div className={styles.overlayFootCell}>{controls}</div>
          </div>
        </div>
      )}

      <p className={styles.protoNote}>{variantNote}</p>
    </section>
  )
}

export default function BrutalistExplorer() {
  return (
    <>
      <VariantState
        variantClass={styles.protoMonolith}
        variantLabel="01A / Monolith — Slab"
        layout="monolithSlab"
        variantNote="Balanced grid. Big face on the left, massive uppercase MAZ HERMON on the right. Type and face share weight. Confident, Swiss-brutalist, the most editorial of the three Monoliths."
      />
      <VariantState
        variantClass={styles.protoMonolith}
        variantLabel="01D / Slab — Foot bar"
        layout="monolithSlabFoot"
        variantNote="Title up top, all supporting metadata collapsed into a single horizontal three-up foot bar at the base of the type column. Each cell carries its own micro label (QUOTE / MOOD / PRESET). Type stays inside the face's vertical envelope."
      />
      <VariantState
        variantClass={styles.protoMonolith}
        variantLabel="01E / Slab — Rows"
        layout="monolithSlabRows"
        variantNote="Compressed title, then a tight definition list: each line is LABEL on the left, content on the right. Reads as a passport / data sheet. Most information per square pixel of the three slabs."
      />
      <VariantState
        variantClass={styles.protoMonolith}
        variantLabel="01F / Slab — Inline mood"
        layout="monolithSlabInline"
        variantNote="Title and the current mood pill share the top row. Lockup / word / controls stack underneath with a tight rhythm. Closest in spirit to the original slab but the title doesn't dominate vertically."
      />
      <VariantState
        variantClass={styles.protoPortrait}
        variantLabel="01B / Monolith — Portrait"
        layout="monolithPortrait"
        variantNote="Portrait-led. The face takes ~70% of the width and is treated as the hero photograph; the name sits small in a top-right corner with a mood pill. Lockup / word / controls run along the foot as a strip. Quiet, observational."
      />
      <VariantState
        variantClass={styles.protoBanner}
        variantLabel="01C / Monolith — Banner"
        layout="monolithBanner"
        variantNote="Massive masthead. Title spans the full width as a banner stretched across the top. Face sits centred beneath it like a front-page portrait. Supporting bits run in a clean three-column foot row. Heavy, presentational, declarative."
      />
      <VariantState
        variantClass={styles.protoManifesto}
        variantLabel="04A / Manifesto — Red"
        layout="manifestoRed"
        variantNote="Political poster. Hot red against ink and bone. The face is stamped to the left at a slight tilt with a SUBJ/001 tab; condensed Helvetica claim type to the right. Loud, opinionated."
      />
      <VariantState
        variantClass={styles.protoHazard}
        variantLabel="04B / Manifesto — Hazard"
        layout="manifestoHazard"
        variantNote="Workshop / industrial. Same political-poster bones but the accent shifts to caution yellow with a diagonal hazard-tape strip. Claim flips from doctrine to warning. Less politics, more workbench."
      />
      <VariantState
        variantClass={styles.protoOverlay}
        variantLabel="04C / Manifesto — Overlay"
        layout="manifestoOverlay"
        variantNote="Full-bleed and aggressive. The face dominates; three red claim bands stack across it like censorship bars or screen-printed callouts. Type is the second face. The most cinematic of the three Manifestos."
      />
    </>
  )
}
