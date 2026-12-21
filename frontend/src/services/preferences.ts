import { local } from '../infrastructure/storage.ts'

export const motionEnabled = () => local.get('map.motion') !== 'off'
export function saveMotion(enabled: boolean) {
  local.set('map.motion', enabled ? 'on' : 'off')
}

export const soundEnabled = () => local.get('map.sound') === 'on'
export function saveSound(on: boolean) {
  local.set('map.sound', on ? 'on' : 'off')
}

export type Channel = 'music' | 'effects'
const defaults = { music: 55, effects: 36 }

export function volume(channel: Channel) {
  const raw = local.get('audio.' + channel)
  const value = Number(raw)
  return raw?.trim() && Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : defaults[channel]
}
export function saveVolume(channel: Channel, value: number) {
  if (Number.isFinite(value))
    local.set('audio.' + channel, String(Math.min(100, Math.max(0, Math.round(value)))))
}
