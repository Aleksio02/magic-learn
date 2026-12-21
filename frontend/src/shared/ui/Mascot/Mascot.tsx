import { MascotBehavior } from './behavior'
import { useContext } from 'react'
import { memo, useEffect, useId, useRef, useState } from 'react'
import { Body, Tail, Wave } from './Body'
import { Face, Palette, type MascotState } from './Face'
import styles from './Mascot.module.css'

interface Props {
  className?: string
  state?: MascotState
  interactive?: boolean
  pointing?: boolean
  motion?: boolean
}

export const Mascot = memo(function Mascot({
  className,
  state = 'idle',
  interactive = false,
  pointing = false,
  motion = true,
}: Props) {
  const { follow: track, greetings } = useContext(MascotBehavior)
  const id = useId()
  const ref = useRef<SVGSVGElement>(null)
  const [greeting, setGreeting] = useState(false)
  const pose = greeting && state !== 'sleeping' ? 'celebration' : state
  const waving = pose === 'celebration'

  useEffect(() => {
    if (!greeting) return
    const timer = window.setTimeout(() => setGreeting(false), 1800)
    return () => window.clearTimeout(timer)
  }, [greeting])

  useEffect(() => {
    const svg = ref.current
    if (!svg || !motion || !track || pose !== 'idle') return
    const element = svg
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      clientX = 0,
      clientY = 0
    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      element.style.removeProperty('--look-x')
      element.style.removeProperty('--look-y')
      element.style.removeProperty('--lean')
    }
    function follow(event: PointerEvent) {
      if (event.pointerType === 'touch' || reduce.matches) return
      clientX = event.clientX
      clientY = event.clientY
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const bounds = element.getBoundingClientRect()
        if (!bounds.width) return
        const dx = clientX - bounds.left - bounds.width * 0.54
        const dy = clientY - bounds.top - bounds.height * 0.46
        const distance = Math.max(bounds.width * 0.6, Math.hypot(dx, dy))
        element.style.setProperty('--look-x', (6 * dx) / distance + 'px')
        element.style.setProperty('--look-y', (4 * dy) / distance + 'px')
        element.style.setProperty('--lean', (4 * dx) / distance + 'deg')
      })
    }
    window.addEventListener('pointermove', follow)
    document.addEventListener('pointerleave', reset)
    reduce.addEventListener('change', reset)
    return () => {
      reset()
      window.removeEventListener('pointermove', follow)
      document.removeEventListener('pointerleave', reset)
      reduce.removeEventListener('change', reset)
    }
  }, [pose, motion, track])

  const art = (
    <svg
      className={styles.art}
      data-pose={pose}
      data-motion={motion}
      ref={ref}
      viewBox="42 -8 440 518"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Palette id={id} />
      <g className={styles.figure}>
        <Tail id={id} />
        <Body
          id={id}
          raised={waving || pointing ? 'left' : pose === 'thinking' ? 'right' : undefined}
        />
        <Face id={id} state={pose} />
        {(waving || pointing) && <Wave />}
        {pose === 'thinking' && (
          <g className={styles.paw}>
            <path
              d="M318 397Q366 398 332 326Q322 294 302 295Q276 295 288 324L306 357Q301 390 318 397Z"
              fill="#ffe5d4"
              stroke="#48273f"
              strokeWidth="4"
            />
            <path
              d="M287 319Q280 297 301 295Q317 294 327 318Q317 332 298 333Z"
              fill="#644160"
            />
            <path
              d="M295 300Q302 303 304 309M306 297Q312 301 313 305"
              stroke="#41253e"
              strokeWidth="3"
              fill="none"
            />
          </g>
        )}
        {pose === 'thinking' && (
          <g className={styles.question}>
            <path
              d="M445 101C444 68 491 73 483 99C479 110 463 110 463 125M463 142v1"
              fill="none"
              stroke="#ffd076"
              strokeWidth="11"
            />
          </g>
        )}
        {pose === 'surprised' && (
          <path
            d="M423 79l-6 44m-4 17v2M455 103l-16 31m-7 13v2"
            stroke="#ffd076"
            strokeWidth="11"
          />
        )}
        {(waving || pose === 'happy') && (
          <g className={styles.stars} fill="#ffda88">
            <use href={'#' + id + 'spark'} transform="translate(94 175) scale(1.7)" />
            <use href={'#' + id + 'spark'} transform="translate(406 335) scale(1.5)" />
            <use href={'#' + id + 'spark'} transform="translate(444 294)" />
            <use href={'#' + id + 'spark'} transform="translate(62 224)" />
          </g>
        )}
      </g>
    </svg>
  )
  return interactive && greetings ? (
    <button
      className={`${styles.pet} ${className ?? ''}`}
      type="button"
      data-mascot=""
      data-effect="lumi"
      aria-label="Поздороваться с лисёнком"
      onClick={() => setGreeting(true)}
    >
      {art}
    </button>
  ) : (
    <div data-mascot="" className={className} aria-hidden="true">
      {art}
    </div>
  )
})
