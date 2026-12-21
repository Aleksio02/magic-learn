import { pythonCourse } from '../domain/course/catalog.ts'
import { canPlay } from '../domain/course/access.ts'
import type { KeyValueStore } from '../infrastructure/storage.ts'
import { local, session, isDemo } from './workspace.ts'

export interface ProgressRepository {
  readProgress(): number
  completeLevel(level: number): void
  pendingReward(): number
  clearReward(): void
}

export function createGuestProgress(
  store: KeyValueStore,
  rewards: KeyValueStore,
  initial = 0,
  course: { id: string; published: number } = pythonCourse,
): ProgressRepository {
  // Preserve the original Python keys for guests who already have saved levels.
  const prefix = course.id === pythonCourse.id ? 'map' : 'course.' + course.id
  function readProgress() {
    const count = Number(store.get(prefix + '.completed') ?? initial)
    return Number.isInteger(count) && count >= 0 && count <= course.published ? count : initial
  }

  return {
    readProgress,
    completeLevel(level) {
      const completed = readProgress()
      if (level !== completed + 1 || !canPlay(level, completed, course.published)) return
      store.set(prefix + '.completed', String(level))
      rewards.set(prefix + '.reward', String(level))
    },
    pendingReward: () => Number(rewards.get(prefix + '.reward')),
    clearReward: () => rewards.remove(prefix + '.reward'),
  }
}

function progress(course: { id: string; published: number } = pythonCourse) {
  return createGuestProgress(
    local,
    session,
    isDemo() && course.id === pythonCourse.id ? 3 : 0,
    course,
  )
}
export const readProgress = () => progress().readProgress()
export const completeLevel = (level: number) => progress().completeLevel(level)
export const clearReward = () => progress().clearReward()
export const pendingReward = () => progress().pendingReward()
export const courseProgress = (course: { id: string; published: number }) =>
  progress(course).readProgress()
