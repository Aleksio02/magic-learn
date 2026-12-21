import type { KeyValueStore } from '../infrastructure/storage.ts'
export { draftsExpire } from './workspace.ts'
import { draftStore, solutionStore } from './workspace.ts'

export type Material = 'level' | 'chapter'
export interface Solution {
  code: string
  assisted: boolean
  startedAt: number
}
export interface Snapshot extends Solution {
  undo: Solution | null
}
const prefix = '\u0000magic-learn:2:'

function isSolution(value: unknown): value is Solution {
  return (
    !!value &&
    typeof value === 'object' &&
    'code' in value &&
    typeof value.code === 'string' &&
    'assisted' in value &&
    typeof value.assisted === 'boolean' &&
    'startedAt' in value &&
    typeof value.startedAt === 'number' &&
    Number.isFinite(value.startedAt)
  )
}

// В старых черновиках хранится только текст. Он может быть пустым или содержать JSON.
function decode(raw: string | null, starter: string, legacyHelp: boolean): Snapshot {
  if (raw?.startsWith(prefix)) {
    try {
      const record = JSON.parse(raw.slice(prefix.length))
      if (
        isSolution(record) &&
        'undo' in record &&
        (record.undo === null || isSolution(record.undo))
      )
        return { ...record, undo: record.undo }
    } catch {
      // Оставляем исходный текст для восстановления вручную.
    }
  }
  return { code: raw ?? starter, assisted: legacyHelp, startedAt: Date.now(), undo: null }
}

export function createDrafts(store: KeyValueStore) {
  function open(
    kind: Material,
    id: string | number,
    starter: string,
    course = 'python-ege',
    version = 1,
    recall = false,
  ) {
    const key = ['draft', course, kind, id, version].join('.') + (recall ? '.recall' : '')
    const latest = 'latest.' + course + '.' + kind
    const helpKey = ['draft', course, kind, id, 'assisted'].join('.')
    const legacy = kind === 'level' && !recall && version === 1
    let baseline = store.get(key)
    const load = () => decode(baseline, starter, legacy && store.get(helpKey) === '1')
    function reload() {
      baseline = store.get(key)
      return load()
    }
    function changed() {
      return store.get(key) !== baseline
    }
    function commit(value: Snapshot, overwrite = false) {
      if (!overwrite && changed()) return false
      const clear = value.code === starter && !value.assisted && !value.undo
      const next = clear ? null : prefix + JSON.stringify(value)
      if (next === null) store.remove(key)
      else store.set(key, next)
      baseline = next
      if (legacy && store.get(helpKey) !== null) store.remove(helpKey)
      if (!recall) {
        if (value.code !== starter) {
          if (store.get(latest) !== String(id)) store.set(latest, String(id))
        } else if (store.get(latest) === String(id)) store.remove(latest)
      }
      return true
    }
    return {
      load,
      reload,
      commit,
      changed,
      read: () => reload().code,
      saved: () => baseline !== null,
      temporary: () => store.temporary?.(key) ?? false,
      save(code: string) {
        return commit({ ...load(), code, undo: null })
      },
    }
  }
  function latest(kind: Material, course = 'python-ege') {
    return store.get('latest.' + course + '.' + kind)
  }
  return { open, latest }
}
// Выбираем хранилище один раз, чтобы смена аккаунта не перенесла в него открытую работу.
export const drafts = {
  open(...args: Parameters<ReturnType<typeof createDrafts>['open']>) {
    return createDrafts(solutionStore()).open(...args)
  },
  latest: createDrafts(draftStore).latest,
}

// При первой правке переносим старую отметку о подсказке в запись с кодом.
export function setAssisted(level: number, assisted: boolean) {
  const key = 'draft.python-ege.level.' + level + '.assisted'
  if (assisted) draftStore.set(key, '1')
  else draftStore.remove(key)
}
export const wasAssisted = (level: number) =>
  draftStore.get('draft.python-ege.level.' + level + '.assisted') === '1'
