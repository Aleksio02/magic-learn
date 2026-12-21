import { test, expect, button, demo } from './fixtures'

test('Переход через портал и выход из демо без переноса прогресса', async ({ page }) => {
  await demo(page)
  await button(page, 'Портал в локацию «Зачарованный лес»').click()
  await expect(button(page, 'Уровень 6, закрыт')).toBeInViewport()
  await button(page, 'Настройки').click()
  await button(page, 'Выйти из демо').click()
  await expect(page).toHaveURL(/\/courses$/)
  await page.goto('/map')
  await expect(button(page, 'Уровень 1, текущий')).toBeVisible()
  await expect(button(page, 'Уровень 2, закрыт')).toBeVisible()
})

test('Гримуар сохраняет закладку и изученную главу, запускает Python', async ({ page }) => {
  await page.goto('/grimoire')
  const favorite = button(page, 'В избранное')
  await favorite.click()
  await button(page, /Отметить как изученную/).click()
  await page.reload()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await expect(button(page, /Глава изучена/)).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('textbox', { name: 'Код Python' }).fill('print(6 * 7)')
  await button(page, /Запустить/).click()
  await expect(page.locator('pre[aria-live="polite"]')).toHaveText('42')
})

test('Поиск и открытие навыка в атласе', async ({ page }) => {
  await page.goto('/atlas')
  await button(page, 'Пример').click()
  await page.getByLabel('Найти навык').fill('Переменные')
  await button(page, /^Переменные/).click()
  await expect(page.getByRole('heading', { name: 'Переменные' })).toBeVisible()
  await button(page, 'Закрыть карточку').click()
  await expect(page.getByRole('heading', { name: 'Переменные' })).toHaveCount(0)
})

test('Новое имя в профиле сохраняется после перезагрузки', async ({ page }) => {
  await page.goto('/profile')
  await button(page, 'Изменить профиль').click()
  await page.getByRole('dialog').getByLabel('Имя').fill('Алиса')
  await button(page, 'Сохранить').click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Алиса' })).toBeVisible()
})
