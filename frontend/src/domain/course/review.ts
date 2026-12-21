import type { Activity } from '../atlas/stats.ts'
import { canPlay, availableLevels } from './access.ts'

const day = 86_400_000
const intervals = { afterError: 1, firstSuccess: 3, confirmed: 14 } as const

// Одно задание может развивать несколько навыков, но в плане повторений занимает одну строку.
export function reviewState(level: number, events: Activity[], now: number) {
  const history = events
    .filter((e) => e.source === level && e.at <= now)
    .sort((a, b) => a.at - b.at)
  let due: number | null = null
  let reason: 'repair' | 'guided' | 'recall' | 'fresh' = 'recall'
  let solved = false
  let independent = false
  let retained = false
  let confirmed = false
  const confirmations = new Set<Activity>()
  for (const event of history) {
    if (event.kind === 'failed' || event.kind === 'error') {
      reason = 'repair'
      due = event.at
      confirmed = false
      continue
    }
    if (event.kind !== 'passed') continue
    // Повторный запуск готового решения не подтверждает, что ученик помнит алгоритм.
    if (solved && !event.recall) {
      if (reason === 'repair') reason = 'fresh'
      continue
    }
    solved = true
    if (event.assisted) {
      reason = 'guided'
      due = event.at
      confirmed = false
      continue
    }
    independent = true
    // Если ученик начал раньше срока и вернулся позже, учитываем время начала попытки.
    if (reason === 'recall' && due !== null && (event.startedAt ?? event.at) < due) continue
    if (reason === 'recall' && due !== null) {
      retained = true
      confirmations.add(event)
      confirmed = true
    }
    const interval = confirmed
      ? intervals.confirmed
      : reason === 'repair'
        ? intervals.afterError
        : intervals.firstSuccess
    due = event.at + interval * day
    reason = 'recall'
  }
  return {
    level,
    due,
    reason,
    independent,
    retained,
    solved,
    confirmations,
    ready: due !== null && due <= now,
  }
}
export type Review = ReturnType<typeof reviewState>

export function planReviews(events: Activity[], completed: number, now: number) {
  const items = Array.from({ length: availableLevels }, (_, i) => i + 1)
    .filter((level) => canPlay(level, completed))
    .map((level) => reviewState(level, events, now))
  const scheduled = items.filter((item) => item.due !== null).sort((a, b) => a.due! - b.due!)
  const ready = scheduled.filter((item) => item.ready)
  return {
    items,
    ready,
    unassessed: items.filter((i) => i.level <= completed && i.due === null),
    upcoming: scheduled.filter((item) => !item.ready),
    independent: items.filter((i) => i.independent).length,
    retained: items.filter((i) => i.retained).length,
  }
}
export type Plan = ReturnType<typeof planReviews>
export function taskPath(level: number, completed: number) {
  return '/task/' + level + (level <= completed ? '?review=1' : '')
}

export const prompts = [
  'Как выбрать площадку, если две вышки охватывают одинаковое число людей?',
  'Что произойдёт, если в списке только отрицательные числа?',
  'Как проверить, что программа правильно учитывает ноль?',
  'Как убедиться, что последняя соседняя пара попала в перебор?',
  'Какие позиции нельзя считать пиками и почему?',
]

export function reviewDate(time: number) {
  return new Date(time).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}
