# Launch Audit — Accessibility · SEO · Performance

> **Superseded for current work by `docs/ship-plan-2026-06-23.md`.** This audit (a11y/SEO/perf,
> all closed) remains the record of those workstreams. The 2026-06-23 ship plan is the active
> driver toward merge + launch (impeccable design overhaul, Mazmatics→home chapter, /drawing fill).

**Date:** 2026-06-04
**Scope:** the 5 launch routes — `/`, `/code`, `/music`, `/mazmatics`, `/drawing`
**Tooling:** axe-core 4 (Deque — WCAG 2.1 A/AA), Lighthouse 12.8 (Google), manual code review.
**Branch:** `feat/home-redesign`

> Methodology note: automated tools (axe/Lighthouse) catch ~30–40% of WCAG issues. The
> remaining manual checks (keyboard order, reduced-motion, focus visibility) are covered by
> the earlier per-route audit and tracked here too.

---

## 1. Accessibility (target: WCAG 2.1 AA)

Lighthouse a11y score (home, before fixes): **93/100**.

### axe-core violations (before fixes)

| Route        | Violations                                                                      |
| ------------ | ------------------------------------------------------------------------------- |
| `/`          | aria-prohibited-attr (mood word), color-contrast (6), nested-interactive (face) |
| `/code`      | color-contrast (8)                                                              |
| `/music`     | color-contrast (16)                                                             |
| `/mazmatics` | color-contrast (2)                                                              |
| `/drawing`   | **0**                                                                           |

### Distinct issues + fixes

- **[P1] SOUND toggle text fails contrast (4.2–4.27:1)** on every route. Root cause: `SiteNav.module.css`
  redefines `--brut-ink-soft: var(--brut-ink-soft, …0.55)` — a **self-referential cycle** that always
  resolves to the failing 0.55 fallback, defeating the shell's darker token. Fix: remove the cyclic
  redefinitions so the nav inherits the shell tokens; bump the standalone fallback.
- **[P1] `--ink-soft` fails on the `stone` tone (4.43:1)** — plates and "LATEST" tags on `/code`/`/music`.
  Fix: bump `--ink-soft` 0.62 → 0.68 (passes ~5.3:1 on stone, the worst-case light tone).
- **[P1] Brand accents used as small text fail badly** — teal `#5fd3c9` on stone = **1.31:1**, orange
  `#e07d2a` on paper = 2.81:1, `#c25a1a` on stone = 3.2:1. Fix: text/links use `--ink` with the accent as
  underline/decoration only; reserve raw accent for borders, dots, and large display, not body links.
- **[P1] "LIVE" status green `#1a8a4a` = 4.2:1** on paper. Fix: darken to a passing green.
- **[P1] Mood word: `aria-prohibited-attr`** — `<span aria-label="happy">` with no role. Fix: add
  `role="img"` (permits a name on the stylized per-letter text).
- **[P1] Face: `nested-interactive`** — the face container is `role="img"` yet contains interactive
  `role="button"` regions. Fix: change the container to `role="group"` (permits interactive children).
- **[P1 — manual] Reduced motion ignored by JS/WebGL** — LifeFigure auto-spin + MusicGrid flashes keep
  moving under `prefers-reduced-motion`. (CSS reduced-motion already handled; JS not yet.)
- **[done earlier] Focus rings, heading order, drawing alt-text, ARIA tablist, rel=noopener** — fixed in
  prior commits.

**Gate:** re-run axe on all 5 routes → target **0 violations** before calling AA met. Note axe ≠ full AA;
a manual keyboard pass + screen-reader spot check is still owed (see docs to review).

---

## 2. SEO

Lighthouse SEO score (home): **100/100** — but that only covers crawlability + meta basics. Structural
gaps Lighthouse doesn't check:

- **[P1] No `metadataBase`** (root layout) → relative OG/canonical URLs resolve wrong. Fix: `metadataBase: new URL('https://mazhermon.com')`.
- **[P1] No `sitemap`** → add `src/app/sitemap.ts` listing the 5 routes (exclude experiments).
- **[P1] No `robots`** → add `src/app/robots.ts` (allow all, reference sitemap).
- **[P1] No Open Graph image** → link shares render with no preview. Add `src/app/opengraph-image` (1200×630). Biggest gap for a visual portfolio.
- **[P2] OG title wrong on 4 routes** — only `/` sets its own; `/code` etc. inherit the layout's OG title. Fix: per-route `openGraph.title` or a `title.template`.
- **[P2] No canonical URLs** — add `alternates.canonical` per route.
- **[P2] No JSON-LD** — add a `Person` (+ `WebSite`) schema.
- **[P2] No `apple-icon`** — add `src/app/apple-icon.png` (180×180); delete unused Next starter SVGs in `public/`.

**Positives:** every route has unique, well-written title + description; `<html lang="en">`; clean single-h1 heading structure; experiments correctly noindex/404.

---

## 3. Performance

Lighthouse performance (home): **44/100** — poor, dominated by JS weight and render-blocking.

- **[P1] Heavy Three.js/R3F shipped eagerly** in `/` and `/code` first-load JS (~150KB+ gzip of `three`+R3F parsed on load). Fix: `next/dynamic` + `ssr:false` for FaceParticles2D/3D, LifeFigure, MusicGrid, with light placeholders.
- **[P1] WebGL scenes run rAF continuously, no viewport gating** (CodePage LifeFigure, FaceParticles). Fix: IntersectionObserver to pause/unmount off-screen (the `/drawing` ScrollGallery already has the pattern to copy).
- **[P1] Drawing gallery raw `<img>`, ~3MB, up to ~5× oversampled** (2400px into ~464px slots, no srcset). Fix: `next/image` with `fill` + `sizes`.
- **[P2] 7 font families loaded on every route**, ~4 appear unused (Pacifico, Frijole, Cormorant, Playfair). Fix: drop unused.
- **[P2] `priority` prop deprecated in Next 16** (Home featured image) → use `preload`.
- **[P2] 5 music embeds load full third-party players** → click-to-load facade.
- **[P3] High dust particle defaults** (10500/9000) → lower + gate on reduced-motion.

**Biggest wins (ranked):** 1) `next/dynamic` for 3D, 2) IntersectionObserver gating, 3) `next/image` for drawing, 4) drop unused fonts, 5) embed facade.

**Positives:** LifeFigure sim is well-optimized (instancing, pooled buffers, one draw call); images already WebP; featured Home image done right (explicit dims + sizes); embeds lazy + CLS-safe.

---

## Fix log

**Accessibility — DONE (commit `49d8a32`).** axe-core WCAG 2.1 AA: every route 0
violations except one documented decorative exemption (home §-number watermark,
1.4.3 incidental text). Fixed: SiteNav token cycle (SOUND toggle), `--ink-soft`
→ 0.68 (stone), accent-as-text → ink+underline, status green, MusicGrid +
DustControls labels, mood-word `role="img"`, face `role="group"`, plus the
nested-`<main>` landmark. Earlier commits added focus rings, heading order,
drawing alt-text, ARIA tablist, rel=noopener, `&nearr;`→↗.

**SEO — DONE (commit `9cbade4`).** metadataBase, title template, per-route
canonical + derived OG titles, `sitemap.ts`, `robots.ts`, generated
`opengraph-image.tsx`, Person + WebSite JSON-LD, landmark fix. Verified against
a prod server. **Owed by Maz:** real `sameAs` profile URLs (left as TODO).

**Performance — DONE (commits `3ba5cc6`, `7433569`, `acb6913`, `384b6a9`).**

- `next/dynamic` (ssr:false) for all Three.js scenes; dropped 4 unused fonts;
  reduced-motion auto-spin freeze; `priority`→`preload`.
- `next/image` for the drawing gallery — 204KB source → ~24KB at the desktop
  slot (~88% smaller), WebP/AVIF for capable browsers; ~3MB → a few hundred KB.
- IntersectionObserver gating: R3F `frameloop` (LifeFigure, FaceParticles3D)
  and the 2D draw (FaceParticles2D) pause off-screen.
- Click-to-load facade for the 5 music embeds — /music loads 0 third-party
  iframes on arrival (was 5).

**Final Lighthouse:** /music perf **91**, /drawing perf **88** (both a11y 100 /
seo 100 / best-practices 100). Home perf **48**, a11y 96 (the decorative
watermark) — moderate by design: it's the interactive face/particles/GSAP
showcase. **Only optional remainder:** default the home face to `sketch` so
Three.js stays off ~70% of first loads — a deliberate design/UX call, left to Maz.

## Still owed (manual / human)

- Keyboard-only walkthrough + screen-reader spot check (axe ≠ full AA).
- Tablet 768 visual pass; confirm `/drawing` decor SVGs are final art.
- Populate real social URLs in JSON-LD `sameAs`.
