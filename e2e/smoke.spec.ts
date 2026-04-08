import { test, expect } from '@playwright/test'

test('home page loads with correct title', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Maz Hermon/)
})

test('SVG face is visible in hero', async ({ page }) => {
  await page.goto('/')
  const svg = page.locator('[data-mood] svg')
  await expect(svg).toBeVisible()
})

test('nav is present', async ({ page }) => {
  await page.goto('/')
  const nav = page.locator('nav')
  await expect(nav).toBeVisible()
  await expect(nav).toContainText('Maz Hermon')
})

test('about section exists below fold', async ({ page }) => {
  await page.goto('/')
  const about = page.locator('#about')
  await expect(about).toBeAttached()
  await expect(about).toContainText('Consistently Curious')
})
