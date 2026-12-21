import type { AccountClient } from './account.ts'
import type { AwardIcon, LearningEvent } from './notifications.ts'
import type { Skill } from '../../domain/atlas/skills.ts'
import type { Summary } from '../../domain/atlas/stats.ts'
import type { Sector } from '../../domain/rescue/sectors.ts'
import type { Lesson, Mark } from '../grimoire.ts'
import type { AuthMode } from '../auth.ts'

export interface Session {
  mode: 'demo' | 'account' | 'guest'
  label: string
  identity: Identity
}
export interface Identity {
  name: string
  portrait: string
}
export interface CourseCard {
  id: string
  name: string
  specialization: string
  description: string
  accent: string
  destination?: string
  total?: number
  published?: number
  completed: number
}
export interface Mission {
  title: string
  description: string
  difficulty: 1 | 2 | 3
  crystals: number
  status: 'completed' | 'current' | 'locked'
  playable: boolean
  published: boolean
  lockedReason: string
  path: string
}
export interface ReviewItem {
  level: number
  reason: 'repair' | 'guided' | 'recall' | 'fresh'
  due: number | null
}
export interface Dashboard {
  completed: number
  currentLevel: number
  published: number
  total: number
  finished: boolean
  crystals: number
  reward: number
  rank: string
  missions: Record<number, Mission>
  plan: {
    ready: ReviewItem[]
    upcoming: ReviewItem[]
    unassessed: ReviewItem[]
    independent: number
    retained: number
  }
  awards: {
    id: string
    icon: AwardIcon
    title: string
    goal: string
    earned: boolean
    target: number
    count: number
  }[]
  refreshAt: number | null
}
export interface ProfileView {
  dashboard: Dashboard
  identity: Identity
  course: CourseCard
  lastDraft: number | null
  days: { date: Date; active: boolean }[]
}
export interface AtlasView {
  hasActivity: boolean
  now: number
  skills: Skill[]
  stats: Summary[]
  mastered: number
  missions: Record<number, Mission>
  chapters: { id: string; title: string; unlockAfter: number; unlocked: boolean }[]
  guidance: { next?: number; advice: string }[]
}
interface BaseTask {
  level: number
  recall: boolean
  starter: string
  prompt: string
  title: string
}
export type ExerciseTask = BaseTask & {
  kind: 'exercise'
  instruction: string
  example: string
  answer: string
}
export type RescueTask = BaseTask & {
  kind: 'rescue'
  sectors: (Sector & { coverage: number[] })[]
}
export type Task = ExerciseTask | RescueTask

export interface AttemptInfo {
  seconds: number
  assisted: boolean
  startedAt: number
}
export interface Execution {
  code: string
  task: Task
  mode: 'run' | 'check'
  sector?: number
  attempt: AttemptInfo
}
export interface Report {
  events?: LearningEvent[]
  text: string
  passed: boolean
  choice?: number
}
export type Query<T> = (signal: AbortSignal) => Promise<T>

// Страницы работают с моделями экранов. Преобразование ответа API выполняет адаптер.
export interface LearningClient {
  account: AccountClient
  subscribeNotifications?: (receive: (event: LearningEvent) => void) => () => void
  authenticate: (
    mode: AuthMode,
    email: string,
    password: string,
    signal: AbortSignal,
  ) => Promise<void | 'verify'>
  courses: Query<CourseCard[]>
  dashboard: Query<Dashboard>
  acknowledgeReward: (level: number) => void
  profile: Query<ProfileView>
  saveIdentity: (profile: Identity, signal: AbortSignal) => Promise<Identity>
  session: Query<Session>
  setDemo: (active: boolean) => void
  leaveAccount: () => void
  preview: (code: string, signal: AbortSignal) => Promise<string>
  atlas: (example: boolean, signal: AbortSignal) => Promise<AtlasView>
  chapters: Query<Lesson[]>
  mark: (id: string, mark: Mark, value: boolean, signal: AbortSignal) => Promise<void>
  task: (level: number, review: boolean, signal: AbortSignal) => Promise<Task | null>
  hint: (task: Task, attempt: AttemptInfo, signal: AbortSignal) => Promise<string>
  execute: (request: Execution, signal: AbortSignal) => Promise<Report>
  example: (
    chapter: string,
    code: string,
    seconds: number,
    signal: AbortSignal,
  ) => Promise<string>
  introduction: (
    code: string,
    signal: AbortSignal,
  ) => Promise<{ passed: boolean; output: string }>
}
