import { test as base, expect, type Page } from '@playwright/test'
export { expect }
export const test = base.extend({
  page: async ({ page }, runTest) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await runTest(page)
    expect(errors, 'Необработанные ошибки браузера').toEqual([])
  },
})
export const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })
export async function skipTour(page: Page) {
  await button(page, 'Пропустить').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
}
export async function demo(page: Page) {
  await page.goto('/courses')
  await skipTour(page)
  await button(page, 'Открыть демо курса').click()
  await expect(page.getByRole('main', { name: 'Карта уровней' })).toBeVisible()
}
