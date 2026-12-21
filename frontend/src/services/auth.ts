import { startAccount } from './workspace.ts'
import { postJson } from '../infrastructure/http.ts'
export type AuthMode = 'login' | 'register'

export async function authenticate(
  mode: AuthMode,
  email: string,
  password: string,
  signal?: AbortSignal,
) {
  const response = await postJson('/auth/' + mode, { email, password }, signal)

  signal?.throwIfAborted()
  if (response.status === 401) throw new Error('Проверьте почту и пароль.')
  if (response.status === 409) throw new Error('Аккаунт с такой почтой уже существует.')
  if (!response.ok) throw new Error('Не удалось отправить форму. Попробуйте ещё раз.')
  if (response.status === 202) return 'verify' as const
  startAccount(response.headers.get('X-Draft-Scope'))
}
