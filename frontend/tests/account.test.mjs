import test from 'node:test'
import assert from 'node:assert/strict'
import { createAccountClient, remoteAccount } from '../src/services/account.ts'

test('Адаптер передаёт серверу только поля выбранного действия и сигнал отмены', async () => {
  const email = 'lumi@example.com',
    code = '012345',
    newPassword = 'test-only-next',
    currentPassword = 'test-only-old'
  const signal = new AbortController().signal
  for (const [kind, path, fields] of [
    ['requestReset', 'password/forgot', { email }],
    ['requestVerification', 'email/resend', { email }],
    ['verify', 'email/verify', { email, code }],
    ['reset', 'password/reset', { email, code, newPassword }],
    ['change', 'password/change', { currentPassword, newPassword }],
  ]) {
    let call
    const client = remoteAccount(async (...args) => {
      call = args
      return new Response(null, { status: 204 })
    })
    await client.submit({ kind, ...fields }, signal)
    assert.deepEqual(call, ['/auth/' + path, fields, signal])
  }
})
test('Ошибки кода, лимита и отмены не считаются успехом', async () => {
  const action = { kind: 'verify', email: 'lumi@example.com', code: '000000' }
  const controller = new AbortController()
  for (const [status, pattern] of [
    [410, /устарел/],
    [429, /попыток/],
  ]) {
    const client = remoteAccount(async () => new Response(null, { status }))
    await assert.rejects(client.submit(action, controller.signal), pattern)
  }
  const delayed = remoteAccount(async () => {
    controller.abort()
    return new Response(null, { status: 204 })
  })
  await assert.rejects(delayed.submit(action, controller.signal), { name: 'AbortError' })
})
test('Вне dev без API демонстрационное подтверждение отключено', async () => {
  const client = createAccountClient()
  assert.equal(client.mode, 'disabled')
  await assert.rejects(
    client.submit(
      { kind: 'verify', email: 'lumi@example.com', code: '123456' },
      new AbortController().signal,
    ),
    /не подключён/,
  )
})
