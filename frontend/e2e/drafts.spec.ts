import { test, expect, button } from './fixtures'
import type { Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const editor = (page: Page) => page.getByLabel('Программа диспетчера', { exact: true })
test('Конфликт черновиков в двух вкладках и скачивание своей версии', async ({
  page,
  context,
}) => {
  await page.goto('/task/1')
  const original = 'print(10)'
  await editor(page).fill(original)
  await page.reload()
  await expect(editor(page)).toHaveValue(original)
  const second = await context.newPage()
  await second.goto('/task/1')
  await expect(editor(second)).toHaveValue(original)
  await editor(page).fill('print(20)')
  await expect(button(second, 'Сохранить мою')).toBeVisible()
  const download = second.waitForEvent('download')
  await button(second, /^Скачать код Python/).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/-1\.py$/)
  expect(await readFile(await file.path(), 'utf8')).toBe(original)
  await button(second, 'Открыть другую').click()
  await expect(editor(second)).toHaveValue('print(20)')
})
test('Работа без сети, восстановление связи и отмена сброса', async ({ page, context }) => {
  await page.goto('/task/1')
  await expect(editor(page)).toBeVisible()
  await context.setOffline(true)
  await button(page, /Продолжить без сети/).click()
  await expect(button(page, 'Нет сети')).toBeVisible()
  await editor(page).fill('print(42)')
  await context.setOffline(false)
  await expect(button(page, 'Нет сети')).toHaveCount(0)
  await page.reload()
  await expect(editor(page)).toHaveValue('print(42)')
  await button(page, /Сбросить/).click()
  await expect(editor(page)).not.toHaveValue('print(42)')
  await button(page, /Отменить сброс/).click()
  await expect(editor(page)).toHaveValue('print(42)')
})
