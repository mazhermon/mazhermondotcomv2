# Launch review: 4 December 2026

Reviewed against the preview deployment at https://mazhermondotcomv2.vercel.app (`feat/launch-content` @ 9efe1a9).
The question behind this review: _would a front-end engineer or hiring manager reading this site come away impressed?_

## The short version

What's strong and personal, and should be kept:

- The illustrated face hero.
- The dot figure where every collision plays a note.
- The 8×8 sequencer.
- The hand-drawn sketches.
- Copy in Maz's own voice.

Nobody would mistake those for a template.

What could make it look generated:

- The "editorial magazine" apparatus wrapped around them (see the AI tropes section below).
- A few technical gaps that a dev reviewer will notice in DevTools within a minute: no security headers, and heading text that runs together.

## 1. Technical issues a developer will notice (fix before launch)

| #   | Issue                                                                                                                                                                                                                                                                                                       | Where                                                                | Fix                                                                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1.1 | **No security headers.** There's HSTS only: no CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` or `frame-ancestors`. securityheaders.com would grade it D/F, and devs do check portfolios this way.                                                                                  | `next.config.ts`                                                     | Add `headers()`. Run a CSP in Report-Only first, allowing the SoundCloud and Bandcamp iframes.     |
| 1.2 | **Headings run words together** for screen readers and search engines. The accessible name is "Maz Hermon,at home.", "Code thatasks itselfa question." or "nudges kidspast the wobble". This is from line breaks with no space before them.                                                                 | All 5 page h1s, plus home and music h2s                              | Put a real space before each `<br/>` (or use spans with `display:block` and a space between them). |
| 1.3 | `robots.txt` has an invalid `Host: https://…` line (Host is a Yandex-only directive, and takes a bare host).                                                                                                                                                                                                | `src/app/robots.ts`                                                  | Remove it.                                                                                         |
| 1.4 | Leftover placeholder plumbing. `next.config` allows `images.unsplash.com` and `picsum.photos`; `MusicBand.tsx` uses picsum (experiments only); `projects.ts` carries about 10 `source: 'sample'` entries. None of this is visible on the site, but it is once the repo goes public on GitHub (open item 9). | config, `src/lib/projects.ts`, `src/components/shared/MusicBand.tsx` | Delete them. Also consider removing the `(experiments)` routes from the public repo.               |
| 1.5 | `<html lang="en">` while the content is deliberately NZ English (`og:locale` is already `en_NZ`).                                                                                                                                                                                                           | `layout.tsx`                                                         | Use `lang="en-NZ"`.                                                                                |

## 2. SEO and AI-search (GEO)

The basics are already good: unique titles and descriptions, canonicals, a sitemap, Person + WebSite JSON-LD, and Book JSON-LD on /mazmatics.

What modern AI search (ChatGPT search, Perplexity, Google AI Overviews, Claude) also looks for:

| #   | Gap                                         | Fix                                                                                                                                                                                                                                                                                    |
| --- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1 | No `/llms.txt`.                             | Add a short Markdown summary: who Maz is, what each section covers, and links to the key URLs. Optionally add `/llms-full.txt` with the page copy.                                                                                                                                     |
| 2.2 | No explicit AI-crawler policy.              | Add explicit `Allow` rules in `robots.txt` for `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot` and `Google-Extended`. Whether to allow training crawlers as well as search ones is a choice; for a portfolio, being findable is the point. |
| 2.3 | The Person entity is thin.                  | Add `image`, `description`, `alumniOf`/past employers (Xero, Trade Me) and more `sameAs` links: Bandcamp, SoundCloud, Spotify, 9cups.com, mazmatics.com, hitme.mazhermon.com. AI answers lean heavily on a consistent entity graph.                                                    |
| 2.4 | Home isn't typed as a profile.              | Wrap the home page as `ProfilePage` with `mainEntity` → Person (Google's recommended type for personal and creator pages).                                                                                                                                                             |
| 2.5 | Music has no structured data.               | Add a `MusicGroup` (or `Person` + `MusicRecording`/`MusicAlbum`) per alias, with `byArtist` → `#person`. This is the part of the site where AI answers are most likely to cite it ("who is 9cups?").                                                                                   |
| 2.6 | The /code projects have no structured data. | Add `SoftwareSourceCode`/`WebApplication` entries with `author` → `#person`.                                                                                                                                                                                                           |
| 2.7 | Every page shares one OG image.             | Add per-route `opengraph-image.tsx` files so links shared from /music, /code and so on look deliberate.                                                                                                                                                                                |
| 2.8 | The sitemap has no `lastmod`.               | Add it (and drop `changefreq`/`priority`, which Google ignores).                                                                                                                                                                                                                       |
| 2.9 | Drawings are captioned "Sketch 01–16".      | Short real titles would help image search and look less generated.                                                                                                                                                                                                                     |

## 3. AI tropes: what makes it read as "vibe-coded"

The site's frame uses a very recognisable 2025–26 AI design kit. Each element below is fine on its own, but stacked together they're a tell:

- **Section-sign kickers:** "§ 01 · CODE", "§ 01.1 — how it works", "§ 02·a — house / now".
- **Roman numerals and giant ghost numerals** (I–IV, and the big "02", "03", "4"). They're also inconsistent: the last one is "4", not "04".
- **Magazine props:** "FIG. 01 —", "· FIN ·", "FOLIO 04 chapters", "Back to the folio", "SITE INDEX".
- **Wide-tracked mono uppercase meta lines everywhere,** for example "WEBGL · THREE.JS · LIVE · 2026" and "PEN · PAPER · ONGOING". There's also year-stamping in the logo and footer ("MAZ HERMON · 2026", "WELLINGTON · 2026").
- **Serif headline + italic second line + full stop on every headline,** for example "Fun Math _for Kids._", "mazhermon.com.", "Loose Sheets." (and the capitalisation is inconsistent: it's "Loose sheets." on /drawing).
- **The Problem / Approach / Outcome triad** in the case study.
- **Decorative pixel glyphs and coloured squares** next to the kickers.
- **Em dashes in body copy** ("meet at random — every collision plays a note").

Suggested direction (Maz's call): keep the typography and the palette, but strip the magazine apparatus. That means dropping the §, the numerals, FIN and folio. Keep one small label style and use it sparingly, and only put full stops on headlines that are actual sentences. The personal pieces (face, sketches, sound) then carry the identity instead of the frame.

## 4. UX notes

- The "PSST — this site makes noises" popover covers the hero facts on first load, on both mobile and desktop. Show it after the first face click or scroll instead.
- The mood word reads "considering" while the selected button says "thinking". It should match the button.
- The "dotty" render-mode toggle uses the same pill style as the four moods, so it reads as a fifth mood. Separate it visually.
- The Mazmatics home plate is a text-only "cover". A real cover image would land much better (open item 7).
- /code on mobile shows a large blank block where the WebGL figure loads. Check whether it needs a poster or skeleton.

## 5. Lighthouse (mobile, production preview)

| Page       | Perf | A11y | Best practices | SEO | LCP   | TBT      |
| ---------- | ---- | ---- | -------------- | --- | ----- | -------- |
| /          | 67   | 100  | 100            | 100 | 3.3 s | 1,330 ms |
| /code      | 71   | 100  | 100            | 100 | 2.5 s | 1,640 ms |
| /music     | 97   | 100  | 100            | 100 | 2.3 s | 120 ms   |
| /mazmatics | 97   | 100  | 100            | 100 | 2.4 s | 70 ms    |
| /drawing   | 58   | 100  | 100            | 100 | 3.8 s | 3,580 ms |

Treat the performance column with caution. It's lab data from one run on an Intel Mac, and the earlier notes recorded home at 79–92 and drawing at 89. The /drawing TBT doesn't match its tiny script cost (about 400 ms), so that number is mostly machine noise. Once the site has traffic, use Vercel Speed Insights (real users) as the number to quote.

Real items:

- **/drawing: the LCP image is lazy-loaded** (`lcp-lazy-loaded`). Give the first sketch `priority` / `loading="eager"`.
- **/drawing: all 16 images share the same alt pattern** ("Sketch of an imaginary character by Maz Hermon (no. N)"). Write a short individual description for each (see 2.9).
- **Label-in-name (WCAG 2.5.3)** fails on every page. The music facade button shows "Play · SoundCloud", but its aria-label is "Play Catching a Feeling by 9cups". Make the accessible name start with the visible text, e.g. "Play · SoundCloud: Catching a Feeling by 9cups". The nav "SOUND OFF" toggle has the same pattern ("Enable sound").
- Home and /code: TBT is from the WebGL and GSAP boot. /code ships about 183 KiB of unused JS on first load, so splitting the sequencer and the rules panel out would help.

## 6. Fixed on 4 December 2026 (uncommitted, on `feat/launch-content`)

- 1.1 Security headers (CSP, nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options, COOP) in `next.config.ts`; `X-Powered-By` removed. Verified with no CSP violations on any page, including the SoundCloud and Bandcamp players and WebGL.
- 1.2 Headings no longer run together (a space before each `<br />`).
- 1.3 / 2.2 `robots.txt` rewritten: no `Host:` line, with explicit AI-crawler rules.
- 1.4 Removed the sample project data, the unused Mazmatics/Drawing project types, the `CrossLinks`/`PageShell` components and the Unsplash/picsum image config. The experiment-only `MusicBand` still points at picsum; it 404s in production.
- 1.5 `lang="en-NZ"`.
- 2.1 `/llms.txt`.
- 2.3–2.6 Structured data moved to `src/lib/structured-data.ts`: a fuller Person, ProfilePage (home), MusicGroup ×5 (/music), WebApplication ×5 (/code), and the Book now links to `#person`.
- 2.7 Per-route OG images via `src/lib/og-card.tsx`.
- 2.8 Sitemap `lastModified`, with changefreq/priority dropped.
- 5. /drawing LCP image loads eagerly; individual alt text for all 16 sketches; label-in-name fixed on the sound toggles and music facades.
- 4. The sound popover now waits for a scroll (or 9 s) instead of covering the hero on load.
- Maz's requests: the 8×8 sequencer is now one A minor pentatonic scale, one pitch per row; HitMe is first in /code "Everything else"; the home Mazmatics plate shows the real cover plus an inside spread; the /music header has a record crate of 12 real sleeves linking to each alias.

Lighthouse (mobile, local prod build, after fixes): home 90, /code 83, /music 94, /mazmatics 93, /drawing 74. A11y, best practices and SEO are 100 on every page.

Still open: the design-trope strip (section 3), the mood-word synonym vs button label, the "dotty" toggle styling, sketch titles, and the overall colour scheme rethink.
