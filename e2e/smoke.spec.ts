import { test, expect } from '@playwright/test'

/* Launch smoke: every live route renders its headline, the shared nav and
 * skip link, and throws no page errors. */

const ROUTES = [
  { path: '/', title: /Maz Hermon/ },
  { path: '/code', title: /side projects — Maz Hermon/ },
  { path: '/music', title: /^Music: .* — Maz Hermon$/ },
  { path: '/mazmatics', title: /^Mazmatics: .* — Maz Hermon$/ },
  { path: '/drawing', title: /^Drawing: .* — Maz Hermon$/ },
]

for (const { path, title } of ROUTES) {
  test(`${path} renders without errors`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto(path)
    await expect(page).toHaveTitle(title)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('main#main')).toBeAttached()

    const nav = page.getByRole('banner', { name: 'Main navigation' })
    await expect(nav).toBeVisible()
    await expect(nav).toContainText('Maz Hermon')

    expect(errors).toEqual([])
  })
}

for (const { path } of ROUTES) {
  test(`${path} doesn't scroll sideways on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const { scroll, view } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      view: document.documentElement.clientWidth,
    }))
    expect(scroll).toBeLessThanOrEqual(view)
  })
}

test('the drawing page shows only drawings, no table props', async ({
  page,
}) => {
  await page.goto('/drawing')
  await expect(
    page.locator(
      'img[src*="cookie"], img[src*="art-supplies"], img[src*="coffee"], img[src*="vase"]',
    ),
  ).toHaveCount(0)
  await expect(page.locator('main img').first()).toBeVisible()
})

test('skip link is the first tab stop and targets main', async ({
  page,
  browserName,
}) => {
  await page.goto('/mazmatics')
  // Safari only tabs to links with Option held (default macOS setting).
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toHaveAttribute('href', '#main')
})

test('home face SVG is visible in the hero', async ({ page }) => {
  await page.goto('/')
  const face = page.getByLabel('Interactive face illustration of Maz Hermon')
  await expect(face.locator('svg').first()).toBeVisible()
})

test('experiment routes are not public', async ({ page }) => {
  const res = await page.goto('/explore')
  expect(res?.status()).toBe(404)
})

test('unknown routes get the branded 404 with a way back', async ({ page }) => {
  const res = await page.goto('/definitely-not-a-page')
  expect(res?.status()).toBe(404)
  await expect(
    page.getByRole('link', { name: /Back to the folio/ }),
  ).toBeVisible()
})

test('the dot figure renders its WebGL canvas', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/code')
  // Loaded lazily once the page is idle and the figure is near the viewport.
  const canvas = page.locator('figure canvas')
  await expect(canvas).toBeVisible({ timeout: 15_000 })
  const box = await canvas.boundingBox()
  expect(box?.width).toBeGreaterThan(100)
  expect(box?.height).toBeGreaterThan(100)
  expect(errors).toEqual([])
})
