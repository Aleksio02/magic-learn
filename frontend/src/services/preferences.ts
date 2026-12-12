import { local } from '../infrastructure/storage.ts'

export const motionEnabled = () => local.get('map.motion') !== 'off'
export function saveMotion(enabled: boolean) {
  local.set('map.motion', enabled ? 'on' : 'off')
}
