import { test, expect, type Page } from '@playwright/test'

/* The home face: click (or Enter on) the eyes to change expression, the
 * cheeks to change colour scheme. The page greets with a random mood, so
 * these tests read the starting mood rather than assume one. */

const MOODS = ['happy', 'sad', 'grumpy', 'thinking'] as const
type Mood = (typeof MOODS)[number]
const next = (m: Mood): Mood => MOODS[(MOODS.indexOf(m) + 1) % MOODS.length]

const face = (page: Page) =>
  page.getByRole('group', { name: /Interactive face illustration/ })
const eyes = (page: Page) =>
  page.getByRole('button', { name: 'Change face expression' })
const cheeks = (page: Page) =>
  page.getByRole('button', { name: 'Change colour scheme' })
const announcer = (page: Page) => page.locator('#face-announcer')

async function currentMood(page: Page): Promise<Mood> {
  // The greeting mood is picked after hydration; the mood word drops
  // data-pending once it has settled.
  await expect(page.locator('[data-pending]')).toHaveCount(0)
  const mood = (await face(page).getAttribute('data-mood')) as Mood
  expect(MOODS).toContain(mood)
  return mood
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(face(page)).toBeVisible()
})

test.describe('Face interactions', () => {
  test('clicking the eyes moves to the next expression and announces it', async ({
    page,
  }) => {
    const start = await currentMood(page)
    // SVG <g> elements don't take Playwright's centre-point click reliably;
    // dispatch a bubbling click straight to the region.
    await eyes(page).dispatchEvent('click')
    await expect(face(page)).toHaveAttribute('data-mood', next(start))
    await expect(announcer(page)).toHaveText(
      `Expression changed to ${next(start)}`,
    )
  })

  test('cycles through every expression and back to the start', async ({
    page,
  }) => {
    const start = await currentMood(page)
    let mood = start
    for (let i = 0; i < MOODS.length; i++) {
      mood = next(mood)
      await eyes(page).dispatchEvent('click')
      await expect(face(page)).toHaveAttribute('data-mood', mood)
    }
    expect(mood).toBe(start)
  })

  test('clicking a cheek changes the colour scheme and announces it', async ({
    page,
  }) => {
    await cheeks(page).dispatchEvent('click')
    await expect(announcer(page)).toHaveText('Colour scheme changed')
  })
})

test.describe('Keyboard', () => {
  test('both face controls are focusable', async ({ page }) => {
    await cheeks(page).focus()
    await expect(cheeks(page)).toBeFocused()
    await eyes(page).focus()
    await expect(eyes(page)).toBeFocused()
  })

  test('Enter and Space on the eyes change expression', async ({ page }) => {
    const start = await currentMood(page)
    await eyes(page).focus()
    await page.keyboard.press('Enter')
    await expect(face(page)).toHaveAttribute('data-mood', next(start))
    await page.keyboard.press('Space')
    await expect(face(page)).toHaveAttribute('data-mood', next(next(start)))
  })
})

test.describe('Reduced motion', () => {
  test('face controls still work', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    expect(
      await page.evaluate(
        () => matchMedia('(prefers-reduced-motion: reduce)').matches,
      ),
    ).toBe(true)
    const start = await currentMood(page)
    await cheeks(page).dispatchEvent('click')
    await expect(announcer(page)).toHaveText('Colour scheme changed')
    await eyes(page).dispatchEvent('click')
    await expect(face(page)).toHaveAttribute('data-mood', next(start))
  })
})
