import { test, expect, button } from './fixtures'
import type { Page } from '@playwright/test'

const email = 'student@example.test'
const password = 'OnlyForTest42'
async function requestCode(page: Page) {
  await expect(button(page, 'Получить код')).toBeVisible()
  await page.getByPlaceholder('name@example.com').fill(email)
  await button(page, 'Получить код').click()
  return page.getByPlaceholder('······')
}

test('Регистрация проверяет совпадение паролей, подтверждение почты отклоняет неверный код', async ({
  page,
}) => {
  await page.goto('/login')
  await page.getByRole('link', { name: 'Регистрация' }).click()
  await expect(page).toHaveURL(/\/register$/)
  // У входа и регистрации одинаковая подпись поля. Дожидаемся смены формы.
  await expect(button(page, 'Создать аккаунт')).toBeVisible()
  await page.getByLabel('Электронная почта').fill(email)
  await page.getByPlaceholder('Не менее 8 символов').fill(password)
  await page.getByLabel('Повторите пароль', { exact: true }).fill(password + '1')
  await button(page, 'Создать аккаунт').click()
  await expect(page.getByRole('alert')).toContainText('Пароли не совпадают')
  await page.route('**/__test_api/auth/register', (route) => route.fulfill({ status: 202 }))
  await page.route('**/__test_api/auth/email/verify', (route) => {
    const data = route.request().postDataJSON()
    return route.fulfill({
      status: data.email === email && data.code === '123456' ? 204 : 400,
    })
  })
  await page.getByLabel('Повторите пароль', { exact: true }).fill(password)
  await button(page, 'Создать аккаунт').click()
  await expect(page).toHaveURL(/\/verify-email$/)
  const code = page.getByPlaceholder('······')
  await code.fill('000000')
  await button(page, 'Подтвердить почту').click()
  await expect(page.getByRole('alert')).toContainText('Код неверный')
  await code.fill('123456')
  await button(page, 'Подтвердить почту').click()
  await expect(page.getByRole('heading', { name: 'Почта подтверждена' })).toBeVisible()
})
test('Восстановление пароля по коду', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('link', { name: 'Забыли пароль?' }).click()
  await expect(page).toHaveURL(/\/forgot-password$/)
  await page.route('**/__test_api/auth/password/forgot', (route) =>
    route.fulfill({ status: 204 }),
  )
  await page.route('**/__test_api/auth/password/reset', (route) => {
    const data = route.request().postDataJSON()
    return route.fulfill({
      status: data.code === '123456' && data.newPassword === password ? 204 : 422,
    })
  })
  const code = await requestCode(page)
  await code.fill('123456')
  const newPassword = page.getByPlaceholder('Не менее 8 символов')
  const repeat = page.getByLabel('Повторите новый пароль', { exact: true })
  await newPassword.fill(password)
  await repeat.fill(password)
  await button(page, 'Сохранить пароль').click()
  await expect(page.getByRole('heading', { name: 'Пароль обновлён' })).toBeVisible()
})
test('Повторный вход после ошибки и смена пароля в аккаунте', async ({ page }) => {
  await page.route('**/__test_api/auth/login', (route) => {
    const data = route.request().postDataJSON()
    return route.fulfill({
      status: data.email === email && data.password === password ? 204 : 401,
    })
  })
  await page.goto('/login')
  await page.getByPlaceholder('name@example.com').fill(email)
  const loginPassword = page.getByPlaceholder('Введите пароль')
  await loginPassword.fill('WrongPassword')
  await button(page, 'Войти').click()
  await expect(page.getByRole('alert')).toContainText('Проверьте почту и пароль')
  await loginPassword.fill(password)
  await button(page, 'Войти').click()
  await expect(page).toHaveURL(/\/courses$/)
  await page.goto('/change-password')
  const newPassword = page.getByPlaceholder('Не менее 8 символов')
  const repeat = page.getByLabel('Повторите новый пароль', { exact: true })
  await page.getByLabel('Текущий пароль', { exact: true }).fill(password)
  await newPassword.fill(password)
  await repeat.fill(password)
  await button(page, 'Сохранить пароль').click()
  await expect(page.getByRole('alert')).toContainText('отличаться от текущего')
  await page.route('**/__test_api/auth/password/change', (route) =>
    route.fulfill({ status: 204 }),
  )
  await newPassword.fill(password + '2')
  await repeat.fill(password + '2')
  await button(page, 'Сохранить пароль').click()
  await expect(page.getByRole('heading', { name: 'Пароль изменён' })).toBeVisible()
})
