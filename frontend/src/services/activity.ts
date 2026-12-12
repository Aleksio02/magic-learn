import { local } from '../infrastructure/storage.ts'
function dayKey(date: Date) {
  return ['practice', date.getFullYear(), date.getMonth() + 1, date.getDate()].join('.')
}

export function recordPractice() {
  local.set(dayKey(new Date()), '1')
}

export function recentWeek(today = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - 6 + index)
    return { date, active: local.get(dayKey(date)) === '1' }
  })
}
