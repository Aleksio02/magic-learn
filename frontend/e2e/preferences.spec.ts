import { test, expect, button, skipTour } from './fixtures'

test('Масштаб и производительность сохраняются и сбрасываются', async ({ page }) => {
  await page.goto('/settings')
  await button(page, 'Интерфейс').click()
  await button(page, '120%').click()
  const performance = page.getByRole('switch', { name: 'Режим производительности' })
  await performance.click()
  await page.reload()
  await expect(performance).toBeChecked()
  await expect(button(page, '120%')).toHaveAttribute('aria-pressed', 'true')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBeTruthy()
  await button(page, /Сбросить настройки/).click()
  await button(page, 'Сбросить').click()
  await expect(performance).not.toBeChecked()
  await expect(button(page, '100%')).toHaveAttribute('aria-pressed', 'true')
})
test('Люми повторно знакомит ученика с приложением', async ({ page }) => {
  await page.goto('/courses')
  await skipTour(page)
  await page.goto('/settings')
  await button(page, 'Люми и обучение').click()
  await button(page, /Пройти знакомство заново/).click()
  await expect(page).toHaveURL(/\/courses$/)
  await button(page, /Начать знакомство/).click()
  await skipTour(page)
  await page.reload()
  await expect(button(page, 'Открыть демо курса')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('Громкость каналов независима, отключение наград не скрывает ошибки', async ({
  page,
}) => {
  await page.goto('/settings')
  const music = page.getByRole('slider', { name: 'Музыка' })
  const effects = page.getByRole('slider', { name: 'Звуковые эффекты' })
  await music.press('Home')
  await effects.press('End')
  await page.reload()
  await expect(music).toHaveValue('0')
  await expect(effects).toHaveValue('100')
  await button(page, 'Уведомления').click()
  const rewards = page.getByRole('switch', { name: 'Награды' })
  await rewards.click()
  await expect(rewards).not.toBeChecked()
  await page.goto('/notifications')
  await button(page, 'Награда').click()
  await button(page, 'Ошибка').click()
  await expect(page.getByRole('alert')).toContainText('Отметка не сохранена')
  await expect(page.getByText('Награда за уровень 1')).toHaveCount(0)
})
