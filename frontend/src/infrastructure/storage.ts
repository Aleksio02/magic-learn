// Keep the session usable when browser storage is disabled or full.
export interface KeyValueStore {
  temporary?(key: string): boolean
  get(key: string): string | null
  set(key: string, value: string): void
  remove(key: string): void
}

export function browserStore(getStorage: () => Storage): KeyValueStore {
  const fallback = new Map<string, string | null>()
  function persist(key: string, value: string | null) {
    try {
      if (value === null) getStorage().removeItem(key)
      else getStorage().setItem(key, value)
      fallback.delete(key)
    } catch {
      fallback.set(key, value)
    }
  }
  return {
    get(key) {
      if (fallback.has(key)) return fallback.get(key) ?? null
      try {
        return getStorage().getItem(key)
      } catch {
        return null
      }
    },
    temporary: (key) => fallback.has(key),
    set: persist,
    remove: (key) => persist(key, null),
  }
}
export const local = browserStore(() => localStorage)
export const session = browserStore(() => sessionStorage)
