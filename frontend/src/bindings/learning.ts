import { createContext, useContext } from 'react'
import type { LearningClient, Session } from '../services/contracts/learning'

export const LearningContext = createContext<LearningClient | null>(null)
export function useClient() {
  const client = useContext(LearningContext)
  if (!client) throw new Error('LearningContext is missing')
  return client
}

export const SessionContext = createContext<Session | null>(null)
export function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('SessionContext is missing')
  return session
}
