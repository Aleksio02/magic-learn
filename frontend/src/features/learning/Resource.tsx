import { useEffect, useState, type ReactNode } from 'react'
import type { Query } from '../../services/contracts/learning'
import { LearningStatus } from './LearningStatus'
import { useOnline } from '../../shared/ui/useOnline'

interface Props<T> {
  load: Query<T>
  children: (value: T) => ReactNode
  refreshAt?: (value: T) => number | null
}

// При смене задания меняется key. Фоновое обновление сохраняет карту, прокрутку и музыку.
export function Resource<T>({ load, children, refreshAt }: Props<T>) {
  const [result, setResult] = useState<{ value: T } | { failed: true }>()
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    let timer: number | undefined
    // Браузер ограничивает задержку таймера знаковым 32-битным числом.
    const maxDelay = 2 ** 31 - 1
    async function request() {
      try {
        const value = await load(signal)
        if (signal.aborted) return
        setResult({ value })
        const due = refreshAt?.(value)
        if (due != null)
          timer = window.setTimeout(
            request,
            Math.max(1000, Math.min(maxDelay, due - Date.now() + 1)),
          )
      } catch {
        if (signal.aborted) return
        setResult((previous) =>
          previous && 'value' in previous ? previous : { failed: true },
        )
        window.addEventListener(
          'online',
          () => {
            setResult((previous) => (previous && 'value' in previous ? previous : undefined))
            void request()
          },
          { once: true, signal },
        )
      }
    }
    void request()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [load, retry, refreshAt])
  if (result && 'value' in result) return children(result.value)
  if (!result) return <LearningStatus kind="loading" />
  return (
    <RequestFailure
      retry={() => {
        setResult(undefined)
        setRetry((v) => v + 1)
      }}
    />
  )
}
function RequestFailure({ retry }: { retry: () => void }) {
  const online = useOnline()
  return <LearningStatus kind={online ? 'error' : 'offline'} retry={retry} />
}
