export function postJson(path: string, body: unknown, signal?: AbortSignal) {
  const base = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '')
  if (!base)
    throw new Error('Вход ещё не подключён. Пока можно выбрать курс в гостевом режиме.')
  return fetch(base + path, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
}
