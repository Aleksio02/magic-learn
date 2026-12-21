export type AwardIcon = 'star' | 'book' | 'code' | 'trophy' | 'flask' | 'crown'

// The same event can arrive in a response and via a push subscription.
export type LearningEvent = { id: string; title: string; detail: string } & (
  | { kind: 'achievement'; icon: AwardIcon }
  | { kind: 'reward'; crystals: number }
  | { kind: 'success' | 'error' }
)
