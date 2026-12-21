import { local, type KeyValueStore } from '../infrastructure/storage.ts'
export type Channel = 'music' | 'effects'
export interface Preferences {
  music: number
  effects: number
  sound: boolean
  motion: boolean
  economy: boolean
  scale: 100 | 110 | 120
  contrast: boolean
  focus: boolean
  follow: boolean
  greetings: boolean
  achievements: boolean
  rewards: boolean
  confirmations: boolean
}
export const defaults: Readonly<Preferences> = {
  music: 55,
  effects: 36,
  sound: false,
  motion: true,
  economy: false,
  scale: 100,
  contrast: false,
  focus: false,
  follow: true,
  greetings: true,
  achievements: true,
  rewards: true,
  confirmations: true,
}
const keys: Record<keyof Preferences, string> = {
  music: 'audio.music',
  effects: 'audio.effects',
  sound: 'map.sound',
  motion: 'map.motion',
  economy: 'display.economy',
  scale: 'display.scale',
  contrast: 'display.contrast',
  focus: 'display.focus',
  follow: 'lumi.follow',
  greetings: 'lumi.greetings',
  achievements: 'alerts.achievements',
  rewards: 'alerts.rewards',
  confirmations: 'alerts.confirmations',
}
const names = Object.keys(keys) as (keyof Preferences)[]
function normalize(key: keyof Preferences, value: unknown) {
  if (key === 'scale')
    return value === 100 || value === 110 || value === 120 ? value : undefined
  if (key === 'music' || key === 'effects')
    return typeof value === 'number' && Number.isFinite(value)
      ? Math.min(100, Math.max(0, Math.round(value)))
      : undefined
  return typeof value === 'boolean' ? value : undefined
}

// Сохраняем старые ключи карты и звука. Подписчики получают один снимок на пакет изменений.
export function createPreferences(store: KeyValueStore) {
  const listeners = new Set<() => void>()
  let state: Readonly<Preferences> = defaults
  function refresh() {
    const next = { ...defaults }
    for (const name of names) {
      const raw = store.get(keys[name])
      if (!raw?.trim()) continue
      const value = normalize(name, raw === 'on' ? true : raw === 'off' ? false : Number(raw))
      if (value !== undefined) Object.assign(next, { [name]: value })
    }
    if (names.some((name) => state[name] !== next[name])) {
      state = next
      listeners.forEach((listener) => listener())
    }
  }
  refresh()
  function update(patch: Partial<Preferences>) {
    for (const name of names) {
      const value = normalize(name, patch[name])
      if (value === undefined || value === state[name]) continue
      store.set(
        keys[name],
        typeof value === 'boolean' ? (value ? 'on' : 'off') : String(value),
      )
    }
    refresh()
  }
  return {
    getSnapshot: () => state,
    update,
    refresh,
    temporary: () => names.some((name) => store.temporary?.(keys[name])),
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
export const preferences = createPreferences(local)
export const motionEnabled = () => preferences.getSnapshot().motion
export const soundEnabled = () => preferences.getSnapshot().sound
export const volume = (channel: Channel) => preferences.getSnapshot()[channel]
export const saveMotion = (motion: boolean) => preferences.update({ motion })
export const saveSound = (sound: boolean) => preferences.update({ sound })
export const saveVolume = (channel: Channel, value: number) =>
  preferences.update({ [channel]: value })
