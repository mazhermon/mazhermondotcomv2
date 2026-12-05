# Redesign brief (draft, waiting on Maz's references)

The site launched on 5 December 2026 in the "Atelier" design: bone and ink, a serif display face, mono labels. This brief sets up the next design so it can move quickly once the direction is chosen.

## What Maz wants

- **More fun colour.** Colourful, but not childish.
- **A playful feel**, in keeping with the face, the sound and the sketches.
- **Maz sets the direction** by collecting examples first. Mockups come after that, not before.

## Keep

- **The face.** It's the strongest personal asset: mood-reactive, clickable, with sound. Its colour schemes live in `src/components/face/colour-schemes.ts`. Each mood picks one through `MOOD_SCHEME` in `src/app/Home.tsx`, and the new palette should choose those schemes on purpose.
- **The content and structure.** Five routes (home, code, music, Mazmatics, drawing), the copy, the record crate on /music and the sequencer.
- **The quality bar.** Accessibility at WCAG 2.1 AA (text contrast at least 4.5:1, focus rings, reduced motion respected). Lighthouse is currently 100 for accessibility, best practices and SEO on every page, with performance at 82–97 on mobile.

## Drop (the "AI design kit" tells, from `docs/launch-review-2026-12-04.md` §3)

- § section signs, Roman numerals and giant ghost numerals.
- Magazine props: FIG., FIN, folio, "site index".
- Wide-tracked mono uppercase meta lines everywhere, and year stamps ("MAZ HERMON · 2026").
- Serif headline plus italic second line plus a full stop on every heading.
- The Problem / Approach / Outcome triad.
- Decorative pixel glyphs and little coloured squares beside labels.

## Where the look lives today

- **Shared tokens:** `src/app/globals.css` holds fonts, the type scale and the face colours.
- **Page palettes:** each page's CSS module (`Home`, `CodePage`, `MusicPage`, `MazmaticsPage`, `DrawingPage`, `SiteNav`) defines its own bone/ink variables, and there are hard-coded colours in `MusicGrid`, `SoundNudge` and `MusicEmbed`.
- **First step of the redesign:** move these into one token set in `globals.css`, so a palette change happens in one place.
- **Fonts:** loaded in `src/app/layout.tsx`.

## Safety net

- `e2e/visual-regression.spec.ts` screenshots the first screen of every route and the home face, on all three browsers. A redesign changes these on purpose: re-record them with `--update-snapshots` once a page's new look is agreed.
- The smoke, face-interaction and unit tests check behaviour, not looks, so they should keep passing throughout.

## Process

1. Maz collects 5–10 reference sites or images (colour, type, mood) and notes what they like about each.
2. Claude mocks up 2–3 directions from those on a design canvas: the home first screen and one sub-page each.
3. Maz picks one, or mixes them.
4. Apply it: consolidate tokens, then go route by route behind a branch with preview deploys, re-recording screenshots per route.
5. Review, then ship.
