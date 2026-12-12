import { postJson } from '../infrastructure/http'
export type AuthMode = 'login' | 'register'

export async function authenticate(mode: AuthMode, email: string, password: string) {
  const response = await postJson('/auth/' + mode, { email, password })

  if (response.status === 401) throw new Error('Проверьте почту и пароль.')
  if (response.status === 409) throw new Error('Аккаунт с такой почтой уже существует.')
  if (!response.ok) throw new Error('Не удалось отправить форму. Попробуйте ещё раз.')
}
