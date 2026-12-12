// The remaining islands are previews until their exercises are published.
export const availableLevels = 5

export function currentLevelFor(completed: number, published = availableLevels) {
  return Math.min(completed + 1, published)
}

export function canPlay(level: number, completed: number, published = availableLevels) {
  return (
    Number.isInteger(level) && level >= 1 && level <= currentLevelFor(completed, published)
  )
}

export function levelStatus(level: number, completed: number) {
  if (level <= completed) return 'completed'
  return canPlay(level, completed) ? 'current' : 'locked'
}
