import { postJson } from '../infrastructure/http.ts'
import type { AccountAction, AccountClient } from './contracts/account.ts'

const paths = {
  requestReset: '/auth/password/forgot',
  requestVerification: '/auth/email/resend',
  verify: '/auth/email/verify',
  reset: '/auth/password/reset',
  change: '/auth/password/change',
} as const

export function accountError(kind: AccountAction['kind'], status: number) {
  if (status === 429) return 'Слишком много попыток. Попробуйте позже.'
  if (kind === 'change' && (status === 401 || status === 403))
    return 'Проверьте текущий пароль или войдите заново.'
  if ((kind === 'reset' || kind === 'verify') && [400, 401, 404, 410].includes(status))
    return 'Код неверный или устарел. Проверьте письмо или запросите новый код.'
  if (status === 422 && (kind === 'reset' || kind === 'change'))
    return 'Сервер отклонил новый пароль. Попробуйте другой.'
  return 'Не удалось выполнить запрос. Попробуйте позже.'
}

export function remoteAccount(post: typeof postJson): AccountClient {
  return {
    mode: 'remote',
    async submit({ kind, ...fields }, signal) {
      const response = await post(paths[kind], fields, signal)
      signal.throwIfAborted()
      if (!response.ok) throw new Error(accountError(kind, response.status))
    },
  }
}
export function createAccountClient(): AccountClient {
  if (import.meta.env?.VITE_API_URL?.trim()) return remoteAccount(postJson)
  if (import.meta.env?.DEV)
    return {
      mode: 'preview',
      async submit(action, signal) {
        signal.throwIfAborted()
        if ('code' in action && action.code !== '123456')
          throw new Error('В демонстрации используйте код 123456.')
      },
    }
  return {
    mode: 'disabled',
    async submit() {
      throw new Error('Сервер аккаунтов не подключён.')
    },
  }
}
