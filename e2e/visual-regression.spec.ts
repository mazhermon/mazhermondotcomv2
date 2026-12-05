import { test, expect, type Page } from '@playwright/test'

/* Screenshot checks for the launch design: the first screen of each route
 * and the home face in two moods. Live canvases (WebGL, the dot face) and
 * third-party players are masked, since they never render the same twice.
 * Snapshots are per browser and per OS, so they are a local check.
 * After an intended visual change, re-record with:
 *   yarn e2e e2e/visual-regression.spec.ts --update-snapshots */

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  // Keep the "better with sound" popover out of the shots.
  await page.addInitScript(() =>
    sessionStorage.setItem('mh:sound-nudge', 'dismissed'),
  )
})

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('[data-pending]')).toHaveCount(0)
}

const shot = (page: Page) => ({
  mask: [page.locator('canvas'), page.locator('iframe')],
  animations: 'disabled' as const,
  maxDiffPixelRatio: 0.02,
})

const face = (page: Page) =>
  page.getByRole('group', { name: /Interactive face illustration/ })

for (const [label, id] of [
  ['happy', 'happy'],
  ['pensive', 'sad'],
] as const) {
  test(`home hero, ${label}`, async ({ page }) => {
    await page.goto('/')
    await settle(page)
    await page.getByRole('radio', { name: label }).click()
    await expect(face(page)).toHaveAttribute('data-mood', id)
    await page.waitForTimeout(600)
    await expect(page).toHaveScreenshot(`home-${label}.png`, shot(page))
  })
}

for (const route of ['code', 'music', 'mazmatics', 'drawing']) {
  test(`/${route} first screen`, async ({ page }) => {
    await page.goto(`/${route}`)
    await settle(page)
    await page.waitForTimeout(600)
    await expect(page).toHaveScreenshot(`${route}.png`, shot(page))
  })
}
