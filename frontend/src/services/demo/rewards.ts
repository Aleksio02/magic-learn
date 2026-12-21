import { newlyEarned } from '../../domain/course/awards.ts'
import type { LearningEvent } from '../contracts/notifications.ts'
import { earnedCrystals } from '../../domain/course/missions.ts'
import { pythonCourse } from '../../domain/course/catalog.ts'
import type { Learning } from '../learning.ts'

export function progressEvents(
  level: number,
  before: Learning,
  after: Learning,
): LearningEvent[] {
  const events: LearningEvent[] = []
  for (const award of newlyEarned(before.awards, after.awards)) {
    events.push({
      id: pythonCourse.id + ':achievement:' + award.id,
      kind: 'achievement',
      title: award.title,
      detail: award.goal,
      icon: award.icon,
    })
  }
  const crystals = earnedCrystals(after.completed) - earnedCrystals(before.completed)
  if (crystals > 0)
    events.push({
      id: pythonCourse.id + ':reward:' + level,
      kind: 'reward',
      crystals,
      title: 'Награда за уровень ' + level,
      detail: 'Первое прохождение',
    })
  return events
}
