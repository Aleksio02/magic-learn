import { useLayoutEffect, useRef } from 'react'
import { currentLevelFor } from '../../domain/course/access'
import { readProgress } from '../../services/progress'

export function findTarget(target?: string) {
  if (!target) return null
  const selector =
    target === 'island'
      ? '[data-level="' + currentLevelFor(readProgress()) + '"] button'
      : '[data-tour="' + target + '"]'
  return document.querySelector<HTMLElement>(selector)
}

export function useSpotlight(target?: string) {
  const card = useRef<HTMLElement>(null)
  const light = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const panel = card.current!,
      ring = light.current!
    let anchor: HTMLElement | null = null
    function place() {
      const w = window.innerWidth,
        h = window.innerHeight
      const pw = panel.offsetWidth,
        ph = panel.offsetHeight
      const clamp = (n: number, max: number) => Math.max(10, Math.min(n, max - 10))
      let x = (w - pw) / 2,
        y = (h - ph) / 2
      const rect = anchor?.getBoundingClientRect()
      const visible =
        rect &&
        rect.width &&
        rect.height &&
        rect.right > 0 &&
        rect.bottom > 0 &&
        rect.left < w &&
        rect.top < h
      ring.hidden = !visible
      delete ring.dataset.pointer
      if (rect && visible) {
        const left = Math.max(3, rect.left - 6),
          right = Math.min(w - 3, rect.right + 6)
        const top = Math.max(3, rect.top - 6),
          bottom = Math.min(h - 3, rect.bottom + 6)
        Object.assign(ring.style, {
          left: left + 'px',
          top: top + 'px',
          width: right - left + 'px',
          height: bottom - top + 'px',
        })
        if (target === 'python' || target === 'island')
          ring.dataset.pointer = top > 60 ? 'top' : 'bottom'
        x = (left + right - pw) / 2
        y = (top + bottom - ph) / 2
        if (w - right > pw + 32) x = right + 22
        else if (left > pw + 32) x = left - pw - 22
        else if (h - bottom > ph + 32) y = bottom + 22
        else if (top > ph + 32) y = top - ph - 22
        else y = top + bottom < h ? h - ph - 12 : 12
      }
      panel.style.left = clamp(x, w - pw) + 'px'
      panel.style.top = clamp(y, h - ph) + 'px'
    }
    const resize = new ResizeObserver(place)
    resize.observe(panel)
    const wait = new MutationObserver(locate)
    function locate() {
      anchor = findTarget(target)
      if (anchor) {
        wait.disconnect()
        resize.observe(anchor)
        anchor.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
      }
      place()
    }
    if (target) wait.observe(document.body, { childList: true, subtree: true })
    locate()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      resize.disconnect()
      wait.disconnect()
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [target])
  return { card, light }
}
