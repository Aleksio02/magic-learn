import test from 'node:test'
import assert from 'node:assert/strict'
import { createPreferences, defaults } from '../src/services/preferences.ts'
import { browserStore } from '../src/infrastructure/storage.ts'

test('Настройки читают прежние ключи, обновляются пакетом и переживают перезапуск', () => {
  const data = new Map([
    ['map.motion', 'off'],
    ['audio.effects', '0'],
    ['map.sound', 'on'],
  ])
  const store = {
    get: (k) => data.get(k) ?? null,
    set: (k, v) => data.set(k, v),
    remove: (k) => data.delete(k),
  }
  const prefs = createPreferences(store)
  assert.deepEqual(prefs.getSnapshot(), {
    ...defaults,
    motion: false,
    effects: 0,
    sound: true,
  })
  let changes = 0
  const unsubscribe = prefs.subscribe(() => changes++)
  prefs.update({ scale: 120, contrast: true, achievements: false, follow: false })
  assert.equal(changes, 1)
  assert.deepEqual(createPreferences(store).getSnapshot(), prefs.getSnapshot())
  prefs.update({ scale: 900, music: NaN, contrast: 1 })
  assert.equal(changes, 1)
  unsubscribe()
  prefs.update(defaults)
  assert.deepEqual(prefs.getSnapshot(), defaults)
  assert.equal(changes, 1)
})
test('Если браузер отключил хранилище, настройки действуют до перезагрузки', () => {
  const prefs = createPreferences(
    browserStore(() => {
      throw Error('disabled')
    }),
  )
  prefs.update({ music: 130, effects: -1, economy: true })
  assert.equal(prefs.temporary(), true)
  assert.deepEqual(prefs.getSnapshot(), { ...defaults, music: 100, effects: 0, economy: true })
})
