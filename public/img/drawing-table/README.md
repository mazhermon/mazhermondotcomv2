# Drawings — drop folder (read me, Maz)

This is where the `/drawing` gallery and the home page's featured drawing come from.
**No code changes are needed to add drawings** — they're auto-discovered from these folders
at build time. Just drop, optimise, commit.

## How to add drawings (the 3-step loop)

1. **Drop** your image files into **`large/`**.
   - Use **PNG or JPG**. (Not HEIC — export from Apple Photos as JPEG first:
     Photos → File → Export → Export Photos → JPEG.) SVGs work too.
   - Any filename is fine; the name isn't shown to visitors.

2. **Optimise** — from the project root run:
   ```bash
   npm run optimize-images
   ```
   This resizes each image, re-encodes it to WebP (much smaller), and moves your
   original into a hidden `large/.originals/` folder so it's always recoverable.
   (This also runs automatically on every `npm run build`, so you can skip it if
   you're about to build/deploy anyway.)

3. **Commit** the new `*.webp` files (and the updated `.optimized.json`):
   ```bash
   git add public/img/drawing-table
   git commit -m "content(drawing): add new drawings"
   ```

That's it — the drawings appear on `/drawing` and feed the home featured slot
automatically, sorted by filename.

## Folders

- **`large/`** — put new drawings here. (Max edge 2400px, the highest-quality tier.)
- `medium/` (1600px) and `small/` (1000px) exist for smaller variants but you don't
  need them — `large/` alone is enough. The page reads all three and de-dupes by order.
- `.originals/` — auto-created backups of your source files. Leave it alone.
- `.optimized.json` — the optimiser's manifest. Leave it alone; commit it when it changes.

## Notes / known follow-ups

- **Alt text is currently generic** ("Featured drawing"). Per-image, descriptive alt text
  is a polish item in `docs/ship-plan-2026-06-23.md` (Phase 3, Copywriting). If you want a
  specific caption/alt per drawing later, that's where it'll be wired.
- The `/drawing` page keeps the "loose sheets on a table" concept and wants **more drawings**
  to fill the scroll — the more you add here, the fuller and more finished it reads.
- The decorative `*.svg` files in this folder (art-supplies, coffee-cup, etc.) are page
  ornaments, **not** gallery drawings — don't delete them.
