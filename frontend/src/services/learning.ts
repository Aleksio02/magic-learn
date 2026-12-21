import { readActivity } from './atlas.ts'
import { readProgress } from './progress.ts'
import { planReviews, reviewDate } from '../domain/course/review.ts'
import { learningAwards, newlyEarned } from '../domain/course/awards.ts'

export function learningSnapshot(now = Date.now()) {
  const completed = readProgress()
  const plan = planReviews(readActivity(), completed, now)
  return { completed, plan, awards: learningAwards(completed, plan) }
}
export type Learning = ReturnType<typeof learningSnapshot>

export function successMessage(level: number, before: Learning, after: Learning) {
  const { plan, awards } = after
  const earned = newlyEarned(before.awards, awards)
  const item = plan.items.find((i) => i.level === level)
  const feedback = ['✦ Задание пройдено!']
  if (earned.length)
    feedback.push('Получено: ' + earned.map((a) => '«' + a.title + '»').join(', '))
  if (item?.ready) feedback.push('Открой уровень заново и проверь себя в режиме «По памяти».')
  else if (item?.due) feedback.push('Следующее повторение — ' + reviewDate(item.due) + '.')
  return feedback.join('\n')
}
