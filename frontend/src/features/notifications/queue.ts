import type { LearningEvent } from '../../services/contracts/notifications.ts'

interface Queue {
  pending: LearningEvent[]
  recentIds: string[]
}
export const emptyQueue: Queue = { pending: [], recentIds: [] }
export function updateQueue(
  queue: Queue,
  action: LearningEvent | { kind: 'dismiss'; id: string },
): Queue {
  if (action.kind === 'dismiss') {
    if (queue.pending[0]?.id !== action.id) return queue
    return { ...queue, pending: queue.pending.slice(1) }
  }
  if (
    queue.recentIds.includes(action.id) ||
    queue.pending.some((item) => item.id === action.id)
  )
    return queue
  return {
    pending: [...queue.pending, action],
    recentIds: [...queue.recentIds.slice(-199), action.id],
  }
}
