import { useEffect, useRef } from 'react'
// Count intervals between interactions, at most 60 seconds after any action.
export function usePracticeClock() {
  const last = useRef(0)
  const elapsed = useRef(0)

  useEffect(() => {
    function tick(event: Event) {
      if (event.target instanceof Element && event.target.closest('dialog')) {
        last.current = 0
        return
      }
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
  return () => {
    const seconds = Math.round(elapsed.current / 1000)
    elapsed.current = 0
    return seconds
  }
}
