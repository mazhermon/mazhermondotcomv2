# mazhermon.com

Personal site of Maz Hermon: front-end engineering, music, the Mazmatics maths book, and drawings.

Built with Next.js 16 (App Router), React 19 and TypeScript. The interactive pieces use GSAP, Three.js / React Three Fiber and the Web Audio API, with no UI framework. Every route is statically prerendered.

## Running it

Needs Node 26 (see `.nvmrc`) and Yarn 1.

```bash
nvm use
yarn install
yarn dev -p 3010
```

Port 3010 rather than 3000, which is usually taken by another local app.

## Checks

| Command              | What it runs                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------- |
| `yarn typecheck`     | `tsc --noEmit`                                                                                          |
| `yarn lint`          | ESLint (Next core-web-vitals + TypeScript rules)                                                        |
| `yarn test`          | Vitest in watch mode                                                                                    |
| `yarn test:coverage` | The whole unit suite with coverage; fails if coverage drops below the thresholds in `vitest.config.mts` |
| `yarn e2e`           | Playwright: smoke, face interactions and screenshot checks across Chromium, Firefox and WebKit          |
| `yarn format`        | Prettier: format everything                                                                             |
| `yarn verify`        | Formatting check, type check, lint (zero warnings) and unit tests with coverage                         |

These run automatically:

- **pre-commit** (Husky): optimises any new drawing images, checks the staged files are formatted, type-checks the project, then lints the staged files (zero warnings) and runs the unit tests related to them.
- **pre-push**: `yarn verify`.
- **CI** (`.github/workflows/ci.yml`): formatting, type check, lint, unit tests with coverage, then a production build and the Playwright smoke and interaction tests on Chromium.
- **Dependabot** (`.github/dependabot.yml`): weekly dependency updates, minor and patch grouped into one PR.

## Adding drawings

The `/drawing` page and the home page's featured drawing read whatever is in `public/img/drawing-table/large/`, sorted by filename. No code change is needed.

1. Put a JPG or PNG in `public/img/drawing-table/large/` (export HEIC photos as JPEG first).
2. Commit it. The pre-commit hook resizes it, converts it to WebP with no metadata, and updates `scripts/drawings-manifest.json`. `yarn optimize-images` does the same on demand.

The source photo moves to `drawing-originals/`, which is outside `public/` and git-ignored, so camera details and location data are never published. The `.svg` files in that folder are page ornaments, not drawings.

## Layout

```
src/app/            routes: /, /code, /music, /mazmatics, /drawing, plus metadata (robots, sitemap, OG images)
src/app/(experiments)/  design explorations; return 404 in production
src/components/     face, audio gate, sequencer, music embeds, nav
src/lib/            content data, structured data (JSON-LD), pure helpers
src/__tests__/      unit tests
e2e/                Playwright tests
public/llms.txt     summary for AI search engines
scripts/            drawing optimiser
```

## Deploying

Hosted on Vercel (project `mazhermondotcomv2`), live at https://mazhermon.com; `www` redirects to the apex with a 308.

After a deploy, run the smoke and face tests against the live site:

```bash
E2E_BASE_URL=https://mazhermon.com yarn e2e e2e/smoke.spec.ts e2e/face-interactions.spec.ts
```
