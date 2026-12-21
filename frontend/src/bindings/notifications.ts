import { createContext, useContext } from 'react'
import type { LearningEvent } from '../services/contracts/notifications'

export const NotificationContext = createContext<(event: LearningEvent) => void>(() => {})
export const useNotify = () => useContext(NotificationContext)

let serial = 0
export function localEventId() {
  return 'ui:' + ++serial
}
