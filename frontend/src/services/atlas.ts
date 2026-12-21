import { local } from './workspace.ts'
import { actions, type Activity } from '../domain/atlas/stats.ts'

const key = 'guest.python-ege.atlas.v1'
export function readActivity(): Activity[] {
  try {
    const log: unknown = JSON.parse(local.get(key) ?? '[]')
    if (!Array.isArray(log)) return []
    return log.filter(
      (item) =>
        item &&
        Number.isFinite(item.at) &&
        Number.isFinite(new Date(item.at).getTime()) &&
        (item.code === undefined || typeof item.code === 'string') &&
        (item.detail === undefined || typeof item.detail === 'string') &&
        (item.recall === undefined || typeof item.recall === 'boolean') &&
        (item.assisted === undefined || typeof item.assisted === 'boolean') &&
        (item.startedAt === undefined ||
          (Number.isFinite(item.startedAt) && item.startedAt <= item.at)) &&
        Number.isFinite(item.seconds) &&
        Object.hasOwn(actions, item.kind) &&
        (typeof item.source === 'string' || Number.isInteger(item.source)),
    )
  } catch {
    return []
  }
}

export function recordActivity(event: Omit<Activity, 'at'>) {
  const entries = readActivity()
  entries.push({ ...event, at: Date.now() })
  // Keep learning events for lifetime metrics. Limit only the heavy snapshots.
  const oldestSnapshot = entries.length - 501
  if (oldestSnapshot >= 0) {
    delete entries[oldestSnapshot].code
    delete entries[oldestSnapshot].detail
  }
  local.set(key, JSON.stringify(entries))
}

// Example events stay in memory and never update the learner's account.
export function exampleHistory(now: number): Activity[] {
  const day = 86400000
  return [
    { at: now - 13 * day, source: 'basics', kind: 'studied', seconds: 0 },
    { at: now - 12 * day, source: 'loops', kind: 'example', seconds: 75 },
    {
      at: now - 11 * day,
      source: 3,
      kind: 'failed',
      seconds: 144,
      detail: 'На списке [0, 0] программа вернула 0 вместо 2.',
    },
    { at: now - 11 * day + 60000, source: 3, kind: 'hint', seconds: 0 },
    { at: now - 10 * day, source: 3, kind: 'passed', seconds: 240, assisted: true },
    { at: now - 8 * day, source: 3, kind: 'passed', recall: true, seconds: 184 },
    { at: now - 7 * day, source: 2, kind: 'passed', seconds: 120 },
    { at: now - 5 * day, source: 1, kind: 'run', seconds: 210 },
    { at: now - 4 * day, source: 4, kind: 'hint', seconds: 0 },
    { at: now - 3 * day, source: 4, kind: 'passed', seconds: 402, assisted: true },
    { at: now - day, source: 4, kind: 'passed', recall: true, seconds: 276 },
    {
      at: now - 1800000,
      source: 5,
      kind: 'failed',
      seconds: 145,
      detail: 'Проверь границы перебора соседних значений.',
    },
  ]
}
