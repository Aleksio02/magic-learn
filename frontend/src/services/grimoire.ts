import { recordActivity } from './atlas.ts'
import { local } from './workspace.ts'
import { recordPractice } from './activity.ts'
import { chapters, type Chapter } from '../domain/course/chapters.ts'
import { readProgress } from './progress.ts'

export const lastChapter = () => local.get('grimoire.last')
export const rememberChapter = (id: string) => local.set('grimoire.last', id)
export type Mark = 'favorite' | 'studied'

export interface Lesson extends Chapter {
  unlocked: boolean
  favorite: boolean
  studied: boolean
}

interface GrimoireRepository {
  load(): Promise<Lesson[]>
  setMark(id: string, mark: Mark, value: boolean): Promise<void>
}

function markKey(id: string, mark: Mark) {
  return `grimoire.guest.${id}.${mark}`
}

export const grimoire: GrimoireRepository = {
  async load() {
    const progress = readProgress()
    return chapters.map((chapter) => ({
      ...chapter,
      unlocked: progress >= chapter.unlockAfter,
      favorite: local.get(markKey(chapter.id, 'favorite')) === '1',
      studied: local.get(markKey(chapter.id, 'studied')) === '1',
    }))
  },

  async setMark(id, mark, value) {
    if (mark === 'studied' && value) {
      recordPractice()
      recordActivity({ source: id, kind: 'studied', seconds: 0 })
    }
    local.set(markKey(id, mark), value ? '1' : '0')
  },
}
