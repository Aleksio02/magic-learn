import { local, type KeyValueStore } from '../infrastructure/storage.ts'

export const sections = ['editor', 'rescue', 'atlas', 'profile', 'book'] as const
export type Section = (typeof sections)[number]
export type TourName = Section | 'intro'

export function createTutorials(store: KeyValueStore) {
  const prefix = 'guest.tour.v1.'
  const key = (name: TourName) => prefix + name
  const hintsEnabled = () => store.get(prefix + 'hints') !== 'off'
  function setHints(enabled: boolean) {
    store.set(prefix + 'hints', enabled ? 'on' : 'off')
  }
  function step(name: TourName) {
    if (name !== 'intro' && (!hintsEnabled() || store.get(key('intro')) !== 'done'))
      return null
    const saved = store.get(key(name))
    return saved === 'done' ? null : (saved ?? '')
  }
  function clearExercise() {
    store.remove(prefix + 'draft')
    store.remove(prefix + 'skipped')
  }
  function finish(name: TourName, skip = false) {
    store.set(key(name), 'done')
    if (name === 'intro') {
      clearExercise()
      setHints(!skip)
    }
  }
  function restart() {
    clearExercise()
    for (const name of sections) store.remove(key(name))
    store.remove(key('intro'))
    setHints(true)
  }
  return {
    step,
    finish,
    restart,
    hintsEnabled,
    setHints,
    save: (name: TourName, id: string) => store.set(key(name), id),
    hasSpark: () => store.get(prefix + 'spark') === '1',
    draft: () => store.get(prefix + 'draft') ?? 'print("")',
    saveDraft: (value: string) => store.set(prefix + 'draft', value),
    skipExercise: () => store.set(prefix + 'skipped', '1'),
    skippedExercise: () => store.get(prefix + 'skipped') === '1',
    earnSpark: () => {
      store.remove(prefix + 'skipped')
      store.set(prefix + 'spark', '1')
    },
  }
}
export const tutorials = createTutorials(local)
