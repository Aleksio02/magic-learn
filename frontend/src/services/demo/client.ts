import { createAccountClient } from '../account.ts'
import { setDemo, leaveAccount, workspaceLabel, isAccount, isDemo } from '../workspace.ts'
import type { LearningClient, Query } from '../contracts/learning.ts'
import { authenticate } from '../auth.ts'
import { readProfile, saveProfile } from '../profile.ts'
import { pendingReward, clearReward } from '../progress.ts'
import { executePython } from '../practice.ts'

function query<T>(read: () => T): Query<T> {
  return async (signal) => {
    signal.throwIfAborted()
    return read()
  }
}

export const localClient: LearningClient = {
  account: createAccountClient(),
  async execute(request, signal) {
    const { localPractice } = await import('./practice.ts')
    return localPractice.execute(request, signal)
  },
  async hint(task, attempt, signal) {
    const { localPractice } = await import('./practice.ts')
    return localPractice.hint(task, attempt, signal)
  },
  async introduction(code, signal) {
    const { localPractice } = await import('./practice.ts')
    signal.throwIfAborted()
    return localPractice.introduction(code, signal)
  },
  async example(chapter, code, seconds, signal) {
    const { localPractice } = await import('./practice.ts')
    signal.throwIfAborted()
    return localPractice.example(chapter, code, seconds, signal)
  },
  authenticate,
  async courses(signal) {
    const { catalog } = await import('./models.ts')
    signal.throwIfAborted()
    return catalog()
  },
  async dashboard(signal) {
    const { dashboard } = await import('./models.ts')
    signal.throwIfAborted()
    return dashboard()
  },
  async profile(signal) {
    const { profile } = await import('./models.ts')
    signal.throwIfAborted()
    return profile()
  },
  setDemo,
  leaveAccount,
  session: query(() => ({
    mode: isDemo() ? 'demo' : isAccount() ? 'account' : 'guest',
    label: workspaceLabel(),
    identity: readProfile(),
  })),
  async preview(code, signal) {
    const [text] = await executePython(code, [[]], signal)
    return text
  },
  async saveIdentity({ name, portrait }, signal) {
    signal.throwIfAborted()
    return saveProfile(name, portrait)
  },
  async atlas(example, signal) {
    const { atlas } = await import('./atlas.ts')
    signal.throwIfAborted()
    return atlas(example)
  },
  async task(level, review, signal) {
    const { describeTask } = await import('./practice.ts')
    signal.throwIfAborted()
    return describeTask(level, review)
  },
  async chapters(signal) {
    const { grimoire } = await import('../grimoire.ts')
    signal.throwIfAborted()
    return grimoire.load()
  },
  async mark(id, mark, value, signal) {
    const { grimoire } = await import('../grimoire.ts')
    signal.throwIfAborted()
    return grimoire.setMark(id, mark, value)
  },
  acknowledgeReward(level) {
    if (level && pendingReward() === level) clearReward()
  },
}
