import {
  local as device,
  session as tab,
  type KeyValueStore,
} from '../infrastructure/storage.ts'

// Режим демо действует в одной вкладке и не меняет гостевые данные.
export const isDemo = () => tab.get('workspace.demo') === '1'
export function setDemo(active: boolean) {
  if (active) tab.set('workspace.demo', '1')
  else tab.remove('workspace.demo')
}
export const isAccount = () => !!tab.get('workspace.account')
export function startAccount(draftScope?: string | null) {
  tab.remove('workspace.draftScope')
  if (draftScope && /^[a-zA-Z0-9_-]{1,128}$/.test(draftScope))
    tab.set('workspace.draftScope', draftScope)
  setDemo(false)
  // Прогресс хранится отдельно для каждого входа, пока сервер не возвращает профиль.
  tab.set(
    'workspace.account',
    Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
  )
}
export function leaveAccount() {
  tab.remove('workspace.draftScope')
  setDemo(false)
  tab.remove('workspace.account')
}
export function scopedStore(base: KeyValueStore, prefix: string): KeyValueStore {
  return {
    get: (key) => base.get(prefix + key),
    set: (key, value) => base.set(prefix + key, value),
    remove: (key) => base.remove(prefix + key),
    temporary: (key) => base.temporary?.(prefix + key) ?? false,
  }
}
function activeStore(base: KeyValueStore) {
  const account = tab.get('workspace.account')
  if (isDemo()) return scopedStore(base, 'demo.')
  if (account) return scopedStore(tab, 'account.' + account + '.')
  return base
}
function workspaceStore(base: KeyValueStore): KeyValueStore {
  return {
    get: (key) => activeStore(base).get(key),
    set: (key, value) => activeStore(base).set(key, value),
    remove: (key) => activeStore(base).remove(key),
    temporary: (key) => activeStore(base).temporary?.(key) ?? false,
  }
}
export const local = workspaceStore(device)
export const session = workspaceStore(tab)
export const workspaceLabel = () =>
  isDemo() ? 'Деморежим' : isAccount() ? 'Текущая сессия' : 'Гостевой профиль'

// Без постоянного ключа аккаунта оставляем решения в сессии текущей вкладки.
function accountDraftScope() {
  return !isDemo() && isAccount() ? tab.get('workspace.draftScope') : null
}
export function draftsExpire() {
  return !isDemo() && isAccount() && !accountDraftScope()
}
export function solutionStore() {
  const scope = accountDraftScope()
  return scope ? scopedStore(device, 'solutions.' + scope + '.') : activeStore(device)
}
export const draftStore: KeyValueStore = {
  get: (key) => solutionStore().get(key),
  set: (key, value) => solutionStore().set(key, value),
  remove: (key) => solutionStore().remove(key),
  temporary: (key) => solutionStore().temporary?.(key) ?? false,
}
