import { reviewState } from '../course/review.ts'
import type { Skill } from './skills.ts'

export const actions = {
  studied: 'Глава изучена',
  example: 'Практика в гримуаре',
  hint: 'Открыта подсказка',
  run: 'Запуск программы',
  passed: 'Решено',
  failed: 'Не все тесты пройдены',
  error: 'Ошибка выполнения',
}

export type Activity = {
  at: number
  source: string | number
  kind: keyof typeof actions
  seconds: number
  assisted?: boolean
  recall?: boolean
  startedAt?: number
  detail?: string
  code?: string
}

export const statuses = [
  'Закрыто',
  'Доступно',
  'Изучается',
  'Практика',
  'Освоено',
  'Закреплено',
  'Повторить',
] as const
const day = 86400000
export function summarize(skill: Skill, events: Activity[], unlocked: boolean, now: number) {
  const history = events
    .filter((e) =>
      typeof e.source === 'number'
        ? skill.levels.includes(e.source)
        : skill.chapter === e.source,
    )
    .sort((a, b) => a.at - b.at)
  const checks = history.filter((e) => e.kind === 'failed' || e.kind === 'passed')
  const first = new Map<number | string, Activity>()
  const solved = new Set<number | string>()
  const independent = new Set<number | string>()
  const points: { at: number; score: number }[] = []
  let score = 0
  let confirmed = false
  let masteredAt: number | undefined
  const evidence = skill.levels.map((level) => reviewState(level, history, now))
  for (const event of history) {
    if (event.kind === 'studied') score = Math.max(score, 10)
    else if (event.kind !== 'hint') score = Math.max(score, 20)
    if (event.kind === 'passed' || event.kind === 'failed') {
      if (!first.has(event.source)) first.set(event.source, event)
    }
    if (event.kind === 'passed') {
      const repeated = solved.has(event.source)
      solved.add(event.source)
      score = Math.max(score, 40)
      if (!event.assisted && (!repeated || event.recall)) {
        independent.add(event.source)
        if (independent.size >= 2 && masteredAt === undefined) masteredAt = event.at
        confirmed =
          confirmed ||
          (masteredAt !== undefined &&
            event.at - masteredAt >= 3 * day &&
            !!event.recall &&
            evidence.some((item) => item.confirmations.has(event)))
        score = confirmed ? 100 : independent.size >= 2 ? 80 : 60
      }
    }
    points.push({ at: event.at, score })
  }
  const reviewAt =
    evidence
      .map((i) => i.due)
      .filter((time): time is number => time !== null)
      .sort((a, b) => a - b)[0] ?? null
  const status =
    !unlocked && !history.length
      ? 0
      : reviewAt && now >= reviewAt
        ? 6
        : confirmed
          ? 5
          : score >= 80
            ? 4
            : score >= 20
              ? 3
              : history.length
                ? 2
                : 1
  return {
    history: history.reverse(),
    score,
    points,
    status,
    reviewAt,
    checks: checks.length,
    lastUse: history.find((e) => e.kind !== 'hint' && e.kind !== 'studied'),
    seconds: history.reduce((sum, e) => sum + e.seconds, 0),
    solved: solved.size,
    independent: independent.size,
    hints: history.filter((e) => e.kind === 'hint').length,
    firstTry: first.size
      ? Math.round(
          ([...first.values()].filter((e) => e.kind === 'passed').length * 100) / first.size,
        )
      : null,
  }
}
export type Summary = ReturnType<typeof summarize>
