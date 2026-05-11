'use client'

import { useMemo, useState } from 'react'
import LifeFigure from '@/components/shared/LifeFigure'
import PageShell from '@/components/projects/PageShell'
import CrossLinks from '@/components/projects/CrossLinks'
import {
  CODE_PROJECTS,
  featuredProject,
  type CodeProject,
  type ProjectStatus,
} from '@/lib/projects'
import styles from './CodePage.module.css'

const STATUS_LABEL: Record<ProjectStatus, string> = {
  live: 'Live',
  released: 'Released',
  wip: 'In progress',
  archive: 'Archive',
  upcoming: 'Soon',
}

export default function CodePage() {
  const featured = featuredProject('code')
  const others = CODE_PROJECTS.filter((p) => p.id !== featured?.id)

  const allTags = useMemo(() => {
    const set = new Set<string>()
    for (const p of CODE_PROJECTS) {
      for (const t of p.stack) set.add(t)
      for (const t of p.tags) set.add(t)
    }
    return Array.from(set).sort()
  }, [])

  const [activeTag, setActiveTag] = useState<string | null>(null)
  const filtered = activeTag
    ? others.filter(
        (p) => p.stack.includes(activeTag) || p.tags.includes(activeTag),
      )
    : others

  return (
    <PageShell themeClass={styles.theme}>
      {/* ── Hero with full-bleed torus knot ───────────────────────── */}
      <section className={styles.hero}>
        <div className={styles.heroCanvas} aria-hidden="true">
          <LifeFigure initialDotCount={80} themeId="pentatonic" fill />
        </div>
        <div className={styles.heroScrim} aria-hidden="true" />
        <div className={styles.heroInner}>
          <p className={styles.heroEyebrow}>§ 01 — code</p>
          <h1 className={styles.heroTitle}>
            Code that <span className={styles.heroEm}>asks itself</span> a question.
          </h1>
          <p className={styles.heroLede}>
            Front-end experiments, shipped tools, and the occasional conference
            talk. Built because something would not let go.
          </p>
          <p className={styles.heroHint} aria-hidden="true">
            Drag to spin. Click any dot to break it.
          </p>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────── */}
      <section className={styles.rules} aria-labelledby="rules-heading">
        <div className={styles.rulesInner}>
          <header className={styles.rulesHeader}>
            <p className={styles.rulesEyebrow}>§ rules of the game</p>
            <h2 id="rules-heading" className={styles.rulesTitle}>
              A small game of life, on a knotted torus.
            </h2>
            <p className={styles.rulesLede}>
              Coloured dots travel the edges of a torus knot. Each one is
              alive, has a size, and a sound. What happens next depends on
              who they bump into.
            </p>
          </header>

          <ol className={styles.rulesGrid}>
            <li className={styles.rule}>
              <h3 className={styles.ruleTitle}>Different sizes merge</h3>
              <p className={styles.ruleBody}>
                When two dots of different sizes collide they fuse into one
                bigger, slower dot. The new colour is the average of its
                parents — so the palette drifts toward muddy mixes the
                more merging happens.
              </p>
            </li>
            <li className={styles.rule}>
              <h3 className={styles.ruleTitle}>Same size shatters</h3>
              <p className={styles.ruleBody}>
                Two dots of the same size meet and the impact breaks them
                both apart into a handful of fresh, smallest-tier dots.
                Order out of order — the simulation never goes quiet for
                long.
              </p>
            </li>
            <li className={styles.rule}>
              <h3 className={styles.ruleTitle}>The smallest are the floor</h3>
              <p className={styles.ruleBody}>
                The smallest tier doesn&rsquo;t shatter — those dots can
                only merge. Without that floor the cascade would never
                stop and the whole graph would dissolve into static.
              </p>
            </li>
            <li className={styles.rule}>
              <h3 className={styles.ruleTitle}>Bigger means slower</h3>
              <p className={styles.ruleBody}>
                Speed is inversely tied to size, the same way a real ball
                of mass moves more reluctantly than a marble. The biggest
                merged dots crawl; the babies bolt.
              </p>
            </li>
            <li className={styles.rule}>
              <h3 className={styles.ruleTitle}>Click breaks a dot</h3>
              <p className={styles.ruleBody}>
                You can poke the simulation: clicking any dot fractures
                it into two or three smaller pieces that scatter outward.
                Hold-and-drag spins the whole figure.
              </p>
            </li>
            <li className={styles.rule}>
              <h3 className={styles.ruleTitle}>Every collision is a note</h3>
              <p className={styles.ruleBody}>
                Each of the seven base colours maps to a pitch in the
                active scale. Merges play a small chord, shatters play a
                short descending arpeggio. The piece is composed entirely
                by accidents.
              </p>
            </li>
          </ol>

          <p className={styles.rulesCredit}>
            With a nod to{' '}
            <a
              href="https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life"
              target="_blank"
              rel="noreferrer"
            >
              <strong>John Horton Conway</strong>&rsquo;s Game of Life (1970)
            </a>
            , the cellular automaton whose four-rule grid showed how rich
            behaviour can fall out of laughably simple local rules. This
            piece keeps that spirit and trades the grid for a 3D graph,
            cells for moving particles, and birth/death for merge/shatter.
            Same idea, different stage.
          </p>
        </div>
      </section>

      {/* ── Featured case study ───────────────────────────────────── */}
      {featured && featured.caseStudy && (
        <section className={styles.featured} aria-labelledby="featured-heading">
          <div className={styles.featuredInner}>
            <p className={styles.featuredEyebrow}>Featured · {featured.year}</p>
            <h2 id="featured-heading" className={styles.featuredTitle}>
              {featured.title}
            </h2>
            <p className={styles.featuredSummary}>{featured.summary}</p>
            <dl className={styles.caseStudy}>
              <div className={styles.caseRow}>
                <dt>Problem</dt>
                <dd>{featured.caseStudy.problem}</dd>
              </div>
              <div className={styles.caseRow}>
                <dt>Approach</dt>
                <dd>{featured.caseStudy.approach}</dd>
              </div>
              <div className={styles.caseRow}>
                <dt>Outcome</dt>
                <dd>{featured.caseStudy.outcome}</dd>
              </div>
            </dl>
            <ul className={styles.stackRow}>
              {featured.stack.map((s) => (
                <li key={s} className={styles.stackChip}>
                  {s}
                </li>
              ))}
            </ul>
            {featured.liveUrl && (
              <a className={styles.featuredCta} href={featured.liveUrl}>
                See it live <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </section>
      )}

      {/* ── Index ───────────────────────────────────────────────── */}
      <section className={styles.index} aria-labelledby="index-heading">
        <header className={styles.indexHeader}>
          <p className={styles.indexEyebrow}>{others.length} more</p>
          <h2 id="index-heading" className={styles.indexTitle}>
            Everything else.
          </h2>
        </header>

        <div className={styles.filterRow} role="tablist" aria-label="Filter by tag">
          <button
            type="button"
            role="tab"
            aria-selected={activeTag === null}
            className={styles.filterChip}
            onClick={() => setActiveTag(null)}
            data-active={activeTag === null}
          >
            All
          </button>
          {allTags.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={activeTag === t}
              className={styles.filterChip}
              onClick={() => setActiveTag(t)}
              data-active={activeTag === t}
            >
              {t}
            </button>
          ))}
        </div>

        <ul className={styles.projectList}>
          {filtered.map((p) => (
            <CodeProjectRow key={p.id} project={p} />
          ))}
          {filtered.length === 0 && (
            <li className={styles.emptyRow}>Nothing tagged with “{activeTag}”.</li>
          )}
        </ul>
      </section>

      <CrossLinks current="code" />
    </PageShell>
  )

  function CodeProjectRow({ project }: { project: CodeProject }) {
    return (
      <li className={styles.projectRow}>
        <span className={styles.projectYear}>{project.year}</span>
        <div className={styles.projectBody}>
          <h3 className={styles.projectTitle}>{project.title}</h3>
          <p className={styles.projectSummary}>{project.summary}</p>
          <ul className={styles.projectStack}>
            {project.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <span className={`${styles.projectStatus} ${styles[`status-${project.status}`]}`}>
          {STATUS_LABEL[project.status]}
        </span>
        {project.liveUrl ? (
          <a className={styles.projectLink} href={project.liveUrl}>
            <span className="visually-hidden">Open {project.title}</span>
            <span aria-hidden="true">↗</span>
          </a>
        ) : project.repoUrl ? (
          <a className={styles.projectLink} href={project.repoUrl}>
            <span className="visually-hidden">Repo for {project.title}</span>
            <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <span className={styles.projectLinkPlaceholder} aria-hidden="true">·</span>
        )}
      </li>
    )
  }
}
