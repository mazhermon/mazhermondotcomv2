import { test, expect } from '@playwright/test'

// fixme: these snapshots (April 2026) predate the home redesign: the face
// now greets with a random mood and different colour schemes. Re-record
// with `yarn e2e e2e/visual-regression.spec.ts --update-snapshots` once
// the design pass settles, pinning the greeting mood first.
test.describe.fixme('Visual regression', () => {
  test('default state — happy mood, original scheme', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('svg')
    // Wait for fonts to load
    await page.waitForTimeout(1000)

    await expect(page.locator('[data-mood]')).toHaveScreenshot(
      'face-happy-original.png',
      { maxDiffPixelRatio: 0.01 },
    )
  })

  test('sad mood', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('svg')
    await page.waitForTimeout(1000)

    await page
      .locator('[data-region="eye"][tabindex="0"]')
      .dispatchEvent('click')
    await page.waitForTimeout(500)

    await expect(page.locator('[data-mood]')).toHaveScreenshot(
      'face-sad-original.png',
      { maxDiffPixelRatio: 0.01 },
    )
  })

  test('after first cheek click — warm sunset scheme', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('svg')
    await page.waitForTimeout(1000)

    await page.locator('[data-region="cheek"]').first().click({ force: true })
    // Wait for flip animation to complete
    await page.waitForTimeout(2000)

    await expect(page.locator('[data-mood]')).toHaveScreenshot(
      'face-happy-warm-sunset.png',
      { maxDiffPixelRatio: 0.01 },
    )
  })
})
