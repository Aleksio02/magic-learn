import type { Dashboard, ProfileView, CourseCard, Mission } from '../contracts/learning.ts'
import {
  canPlay,
  availableLevels,
  currentLevelFor,
  levelStatus,
} from '../../domain/course/access.ts'
import { courses, pythonCourse } from '../../domain/course/catalog.ts'
import { levels } from '../../domain/course/regions.ts'
import { missionFor, earnedCrystals } from '../../domain/course/missions.ts'
import { taskPath } from '../../domain/course/review.ts'
import { recentWeek } from '../activity.ts'
import { courseProgress, readProgress, pendingReward } from '../progress.ts'
import { readProfile } from '../profile.ts'
import { drafts } from '../drafts.ts'
import { learningSnapshot } from '../learning.ts'

export function catalog(): CourseCard[] {
  return courses.map((course) => ({
    ...course,
    completed: course.destination ? courseProgress(course) : 0,
  }))
}
export function missionIndex(completed: number) {
  const result: Record<number, Mission> = {}
  for (const { id } of levels) {
    const published = id <= availableLevels
    const playable = canPlay(id, completed)
    result[id] = {
      ...missionFor(id),
      published,
      playable,
      status: levelStatus(id, completed),
      lockedReason: playable
        ? ''
        : published
          ? 'Сначала пройди уровень ' + (id - 1)
          : 'Задание в разработке',
      path: taskPath(id, completed),
    }
  }
  return result
}
export function dashboard(now = Date.now()): Dashboard {
  const completed = readProgress()
  const { plan, awards } = learningSnapshot(now)
  const earned = awards.filter((a) => a.earned).length
  const ranks = ['Новичок', 'Ученик', 'Искатель', 'Практик', 'Знаток', 'Наставник', 'Мастер']
  const entry = ({ level, due, reason }: (typeof plan.items)[number]) => ({
    level,
    due,
    reason,
  })
  return {
    completed,
    currentLevel: currentLevelFor(completed),
    missions: missionIndex(completed),
    total: levels.length,
    published: availableLevels,
    finished: completed === availableLevels,
    reward: pendingReward(),
    crystals: earnedCrystals(completed),
    rank: ranks[earned],
    awards,
    plan: {
      ready: plan.ready.map(entry),
      upcoming: plan.upcoming.map(entry),
      unassessed: plan.unassessed.map(entry),
      retained: plan.retained,
      independent: plan.independent,
    },
    refreshAt: plan.upcoming[0]?.due ?? null,
  }
}
export function profile(): ProfileView {
  const state = dashboard()
  const last = Number(drafts.latest('level'))
  return {
    dashboard: state,
    identity: readProfile(),
    days: recentWeek(),
    course: { ...pythonCourse, completed: state.completed },
    lastDraft: state.missions[last]?.playable ? last : null,
  }
}
