import { useEffect, useRef } from 'react'
import { recordActivity } from '../../services/atlas'
import type { Activity } from '../../domain/atlas/stats'

// Count intervals between interactions, at most 60 seconds after any action.
export function usePracticeLog(source: number | string) {
  const last = useRef(0)
  const elapsed = useRef(0)
  const assisted = useRef(false)
  useEffect(() => {
    function tick() {
      const now = performance.now()
      if (last.current) elapsed.current += Math.min(now - last.current, 60000)
      last.current = document.hidden ? 0 : now
    }
    window.addEventListener('keydown', tick)
    window.addEventListener('pointerdown', tick)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.removeEventListener('keydown', tick)
      window.removeEventListener('pointerdown', tick)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  function log(kind: Activity['kind'], detail?: string, code?: string) {
    if (kind === 'hint') assisted.current = true
    recordActivity({
      kind,
      source,
      seconds: Math.round(elapsed.current / 1000),
      assisted: assisted.current,
      detail: detail?.slice(0, 500),
      code: code && code.length > 2048 ? code.slice(0, 2048) + '\n…' : code,
    })
    elapsed.current = 0
  }
  return {
    log,
    hint: (event: React.SyntheticEvent<HTMLDetailsElement>) => {
      if (event.currentTarget.open) log('hint')
    },
  }
}
