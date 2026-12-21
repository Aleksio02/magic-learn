import type { LearningClient } from '../contracts/learning.ts'

// Simulate transport states in development without changing the learner's data.
export function catalogScenario(client: LearningClient, scenario?: string): LearningClient {
  if (!scenario || !['empty', 'slow', 'retry'].includes(scenario)) return client
  let failed = false
  return {
    ...client,
    async courses(signal) {
      // Ignore a mount cancelled by React StrictMode before consuming the one-shot failure.
      await Promise.resolve()
      signal.throwIfAborted()
      if (scenario === 'empty') return []
      if (scenario === 'retry' && !failed) {
        failed = true
        throw new Error('Catalog unavailable')
      }
      if (scenario === 'slow')
        await new Promise<void>((resolve, reject) => {
          const onAbort = () => {
            clearTimeout(timer)
            reject(signal.reason)
          }
          const timer = setTimeout(() => {
            signal.removeEventListener('abort', onAbort)
            resolve()
          }, 1500)
          signal.addEventListener('abort', onAbort, { once: true })
        })
      return client.courses(signal)
    },
  }
}
