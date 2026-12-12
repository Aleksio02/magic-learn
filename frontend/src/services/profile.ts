import { local } from '../infrastructure/storage.ts'

export const portraits = [
  ['bridge-fox', 'Лисёнок'],
  ['island-19', 'Ледяной кристалл'],
  ['island-18', 'Древо света'],
  ['island-20', 'Телескоп'],
] as const

export function readProfile() {
  const portrait = local.get('guest.portrait')
  return {
    name: local.get('guest.name')?.trim() || 'Юный маг',
    portrait: portraits.find(([id]) => id === portrait)?.[0] ?? portraits[0][0],
  }
}

export function saveProfile(name: string, portrait: string) {
  local.set('guest.name', name.trim())
  local.set('guest.portrait', portrait)
  return readProfile()
}
