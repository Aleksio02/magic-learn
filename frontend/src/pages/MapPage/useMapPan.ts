import { useCallback, useLayoutEffect, useRef } from 'react'
import { levels, regions } from '../../domain/course/regions'

export function useMapPan(currentLevel: number, reward: number, motion: boolean) {
  const viewportRef = useRef<HTMLDivElement>(null)

  const focusLevel = useCallback((id: number, behavior: ScrollBehavior) => {
    const viewport = viewportRef.current
    if (!viewport) return
    const level = levels[id - 1]
    const width = viewport.scrollWidth / regions.length
    const start = level.region * width
    const end = start + Math.max(0, width - viewport.clientWidth)
    const target = level.x * width - viewport.clientWidth / 2
    viewport.scrollTo({ left: Math.min(end, Math.max(start, target)), behavior })
  }, [])

  const recenter = useCallback(
    () => focusLevel(currentLevel, 'instant'),
    [currentLevel, focusLevel],
  )

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const reveal =
      motion &&
      reward === currentLevel - 1 &&
      reward > 0 &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    let timer: number | undefined
    if (reveal) {
      focusLevel(reward, 'instant')
      timer = window.setTimeout(() => focusLevel(currentLevel, 'smooth'), 850)
    } else {
      recenter()
    }
    let width = viewport.clientWidth
    const observer = new ResizeObserver(() => {
      if (width === viewport.clientWidth) return
      width = viewport.clientWidth
      recenter()
    })
    observer.observe(viewport)

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
      event.preventDefault()
      viewport!.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : 1)
    }
    viewport.addEventListener('wheel', onWheel, { passive: false })

    let dragStart: number | undefined
    let initialScroll = 0
    function start(event: PointerEvent) {
      if (
        event.pointerType !== 'mouse' ||
        event.button !== 0 ||
        (event.target as Element).closest('button')
      )
        return
      dragStart = event.clientX
      initialScroll = viewport!.scrollLeft
      viewport!.setPointerCapture(event.pointerId)
    }
    function move(event: PointerEvent) {
      if (dragStart !== undefined)
        viewport!.scrollLeft = initialScroll + dragStart - event.clientX
    }
    function end() {
      dragStart = undefined
    }
    viewport.addEventListener('pointerdown', start)
    viewport.addEventListener('pointermove', move)
    viewport.addEventListener('lostpointercapture', end)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      viewport.removeEventListener('wheel', onWheel)
      viewport.removeEventListener('pointerdown', start)
      viewport.removeEventListener('pointermove', move)
      viewport.removeEventListener('lostpointercapture', end)
    }
  }, [recenter, reward, motion, currentLevel, focusLevel])

  return { viewport: viewportRef, recenter }
}
