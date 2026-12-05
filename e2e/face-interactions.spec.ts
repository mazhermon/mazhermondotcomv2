import { test, expect, type Page } from '@playwright/test'

/* The home face. Each test starts from a known mood by clicking a mood
 * button, so nothing depends on the random greeting mood. */

const face = (page: Page) =>
  page.getByRole('group', { name: /Interactive face illustration/ })
const moodButton = (page: Page, mood: string) =>
  page
    .getByRole('radiogroup', { name: 'Select mood' })
    .getByRole('radio', { name: mood })
const eyes = (page: Page) =>
  page.getByRole('button', { name: 'Change face expression' })
const cheeks = (page: Page) =>
  page.getByRole('button', { name: 'Change colour scheme' })
const announcer = (page: Page) => page.locator('#face-announcer')

async function selectMood(page: Page, mood: string) {
  await moodButton(page, mood).click()
  await expect(moodButton(page, mood)).toHaveAttribute('aria-checked', 'true')
  await expect(face(page)).toHaveAttribute('data-mood', mood)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(face(page)).toBeVisible()
  // The greeting mood settles after hydration; wait so it can't override
  // the mood a test picks.
  await expect(page.locator('[data-pending]')).toHaveCount(0)
})

test('mood buttons set the expression', async ({ page }) => {
  await selectMood(page, 'sad')
  await selectMood(page, 'happy')
})

test('clicking the eyes moves to the next expression and announces it', async ({
  page,
}) => {
  await selectMood(page, 'happy')
  // SVG <g> regions don't take Playwright's centre-point click reliably.
  await eyes(page).dispatchEvent('click')
  await expect(face(page)).toHaveAttribute('data-mood', 'sad')
  await expect(announcer(page)).toHaveText('Expression changed to sad')
})

test('clicking a cheek changes the colour scheme and announces it', async ({
  page,
}) => {
  await cheeks(page).dispatchEvent('click')
  await expect(announcer(page)).toHaveText('Colour scheme changed')
})

test('the eyes work from the keyboard', async ({ page }) => {
  await selectMood(page, 'happy')
  await eyes(page).focus()
  await page.keyboard.press('Enter')
  await expect(face(page)).toHaveAttribute('data-mood', 'sad')
})

test('controls still work with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(page.locator('[data-pending]')).toHaveCount(0)
  await selectMood(page, 'grumpy')
  await eyes(page).dispatchEvent('click')
  await expect(face(page)).toHaveAttribute('data-mood', 'thinking')
})
