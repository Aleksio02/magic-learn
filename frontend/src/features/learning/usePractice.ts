import { useNotify } from '../../bindings/notifications'
import { useEffect, useRef, useState } from 'react'
import { useClient } from '../../bindings/learning'
import { usePracticeClock } from './usePracticeClock'
import type { Task } from '../../services/contracts/learning'
interface Draft {
  assisted: boolean
  attempt: number
  startedAt: number
  finishRecall: () => void
  usedHint: () => void
}
export function usePractice(task: Task, draft: Draft) {
  const client = useClient()
  const notify = useNotify()
  const takeSeconds = usePracticeClock()

  const [hint, setHint] = useState('')
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [draft.attempt])
  function attempt() {
    return { startedAt: draft.startedAt, assisted: draft.assisted, seconds: takeSeconds() }
  }
  async function openHint() {
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setHint('Загружаем подсказку…')
    try {
      const text = await client.hint(task, attempt(), controller.signal)
      if (controller.signal.aborted) return
      draft.usedHint()
      setHint(text)
    } catch {
      if (!controller.signal.aborted)
        setHint('Не удалось получить подсказку. Закрой и открой её снова.')
    }
  }
  async function execute(code: string, check: boolean, signal: AbortSignal, sector?: number) {
    const report = await client.execute(
      { task, code, mode: check ? 'check' : 'run', sector, attempt: attempt() },
      signal,
    )
    if (!signal.aborted) {
      if (task.recall && check && report.passed) draft.finishRecall()
      report.events?.forEach(notify)
    }
    return report
  }
  return { execute, hint, openHint }
}
