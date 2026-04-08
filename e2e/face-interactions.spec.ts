import { test, expect } from '@playwright/test'

test.describe('Face interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('svg')
  })

  test('interaction hint is visible initially', async ({ page }) => {
    await expect(page.getByText('Click my face to play')).toBeVisible()
  })

  test('interaction hint disappears after click on face', async ({ page }) => {
    // Use force:true because SVG child paths intercept pointer events on the group
    await page.locator('[data-region="cheek"]').first().click({ force: true })
    await expect(page.getByText('Click my face to play')).not.toBeVisible()
  })

  test('clicking cheek region triggers colour scheme change', async ({
    page,
  }) => {
    // Use force:true because SVG child paths intercept pointer events on the group
    await page.locator('[data-region="cheek"]').first().click({ force: true })

    // Wait for animation to complete
    await page.waitForTimeout(1500)

    // Verify the face-announcer has content about colour change
    const announcer = page.locator('#face-announcer')
    await expect(announcer).toContainText('Colour scheme changed to')
  })

  test('clicking eye region changes mood', async ({ page }) => {
    const container = page.locator('[data-mood]')
    await expect(container).toHaveAttribute('data-mood', 'happy')

    // SVG <g> elements may not respond to Playwright's synthetic click at centre;
    // dispatch a bubbling MouseEvent directly to trigger the React onClick handler
    await page.locator('[data-region="eye"][tabindex="0"]').dispatchEvent('click')
    await expect(container).toHaveAttribute('data-mood', 'sad')
  })

  test('mood cycles through all 5 states', async ({ page }) => {
    const container = page.locator('[data-mood]')
    const expectedMoods = ['sad', 'thoughtful', 'grumpy', 'thinking', 'happy']

    for (const expectedMood of expectedMoods) {
      // SVG <g> elements may not respond to Playwright's synthetic click at centre;
      // dispatch a bubbling MouseEvent directly to trigger the React onClick handler
      await page.locator('[data-region="eye"][tabindex="0"]').dispatchEvent('click')
      await expect(container).toHaveAttribute('data-mood', expectedMood)
    }
  })
})

test.describe('Keyboard navigation', () => {
  test('face regions are focusable via Tab', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('svg')

    // Tab past nav links (wordmark + About), then reach first face region (cheek)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')

    const focused = page.locator(':focus')
    await expect(focused).toHaveAttribute('data-region')
  })

  test('Enter activates face region', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('svg')

    // Focus the eye region that has tabIndex (smile_eyes_bg) and press Enter
    await page.locator('[data-region="eye"][tabindex="0"]').focus()
    await page.keyboard.press('Enter')

    const container = page.locator('[data-mood]')
    await expect(container).toHaveAttribute('data-mood', 'sad')
  })
})

test.describe('Reduced motion', () => {
  test('respects prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.waitForSelector('svg')

    // Click cheek — should change colour scheme instantly without animation
    // Use force:true because SVG child paths intercept pointer events on the group
    await page.locator('[data-region="cheek"]').first().click({ force: true })

    const announcer = page.locator('#face-announcer')
    await expect(announcer).toContainText('Colour scheme changed to')
  })
})
