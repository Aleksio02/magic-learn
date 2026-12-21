import { test, expect, button, demo, skipTour } from './fixtures'

const solution = `def choose_site(sites, crews, radius):
    best, count = 0, -1
    for i, (x, y) in enumerate(sites):
        total = sum(n for a, b, n in crews if (x-a)**2 + (y-b)**2 <= radius**2)
        if total > count:
            best, count = i, total
    return best`

test('Гость проходит поисковую смену и открывает второй остров', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('link', { name: /Выбрать курс без аккаунта/ }).click()
  await skipTour(page)
  await page.getByText('Начать курс', { exact: false }).first().click()
  await button(page, 'Уровень 1, текущий').click()
  await button(page, /Начать задание/).click()
  await skipTour(page)
  await page.getByLabel('Программа диспетчера', { exact: true }).fill(solution)
  await button(page, /Проверить все секторы/).click()
  await expect(page.locator('pre[role=status]')).toContainText('Задание пройдено')
  await expect(
    page.getByRole('status').filter({ hasText: /Новое достижение.*Первый шаг/ }),
  ).toBeVisible()
  await page.goto('/map')
  await page.reload()
  await expect(button(page, 'Уровень 1, пройден')).toBeVisible()
  await expect(button(page, 'Уровень 2, текущий')).toBeVisible()
})
test('Повторение, запуск, неверный ответ, подсказка и полная проверка', async ({ page }) => {
  await demo(page)
  await page.goto('/task/2?review=1')
  const editor = page.getByLabel('Код Python', { exact: true })
  await editor.fill('print(0)')
  await button(page, /Запустить/).click()
  await expect(page.locator('pre')).toHaveText('0')
  await button(page, /Проверить/).click()
  await expect(page.locator('pre')).toContainText('ожидалось')
  await page.getByText(/✧ Подсказка/).click()
  await expect(page.getByText(/с первым элементом/)).toBeVisible()
  await page.reload()
  await expect(editor).toHaveValue('print(0)')
  await expect(page.getByText(/с подсказкой/)).toBeVisible()
  await editor.fill('print(max(values))')
  await button(page, /Проверить/).click()
  await expect(page.locator('pre')).toContainText('Тест 5 пройден')
  await page.reload()
  await expect(editor).toHaveValue(/print\(values\)/)
})
test('Прямая ссылка на закрытый уровень и отсутствующая страница', async ({ page }) => {
  await page.goto('/task/25')
  await expect(page).toHaveURL(/\/locked$/)
  await expect(page.getByRole('heading', { name: 'Остров пока недоступен' })).toBeVisible()
  await page.goto('/missing-page')
  await expect(page.getByText('Ошибка 404')).toBeVisible()
  await page.getByRole('link', { name: 'На карту' }).click()
  await expect(page).toHaveURL(/\/map$/)
})
