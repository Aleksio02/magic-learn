import { preferences } from '../../services/preferences'
import { useCallback } from 'react'
import {
  useRef,
  useEffect,
  useReducer,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react'
import { useClient } from '../../bindings/learning'
import { NotificationContext } from '../../bindings/notifications'
import type { LearningEvent } from '../../services/contracts/notifications'
import { motionEnabled } from '../../services/preferences'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import { Icon } from '../../shared/ui/Icon'
import { emptyQueue, updateQueue } from './queue'
import styles from './Notifications.module.css'

export function Notifications({ children }: { children: ReactNode }) {
  const client = useClient()
  const [queue, dispatch] = useReducer(updateQueue, emptyQueue)
  const receive = useCallback((event: LearningEvent) => {
    const settings = preferences.getSnapshot()
    if (event.kind === 'achievement' && !settings.achievements) return
    if (event.kind === 'reward' && !settings.rewards) return
    if (event.kind === 'success' && !settings.confirmations) return
    dispatch(event)
  }, [])
  useEffect(() => client.subscribeNotifications?.(receive), [client, receive])
  const event = queue.pending[0]
  return (
    <NotificationContext.Provider value={receive}>
      {children}
      <div className={styles.stack} aria-label="Всплывающие уведомления" role="region">
        {event && (
          <Card
            key={event.id}
            event={event}
            remaining={queue.pending.length - 1}
            dismiss={() => dispatch({ kind: 'dismiss', id: event.id })}
          />
        )}
      </div>
    </NotificationContext.Provider>
  )
}

const variants = {
  achievement: { label: 'Новое достижение', pose: 'celebration' },
  reward: { label: 'Награда получена', pose: 'happy' },
  success: { label: 'Сохранено', pose: 'happy' },
  error: { label: 'Ошибка', pose: 'thinking' },
} as const

function Emblem({ event }: { event: LearningEvent }) {
  return (
    <div className={styles.emblem} aria-hidden="true">
      <div className={styles.seal}>
        {event.kind === 'achievement' ? (
          <Icon name={event.icon} />
        ) : event.kind === 'reward' ? (
          <svg viewBox="0 0 36 42" width="32">
            <path fill="#ad91ff" stroke="#f3eaff" d="M18 1L34 14 29 30 18 41 6 30 2 14Z" />
            <path fill="#fff3ff" d="M18 1L10 15 2 14Z" />
            <path fill="#734ee7" d="M2 14L10 15 18 41 6 30ZM26 15L34 14 18 41Z" />
            <path fill="#ddf9ff" d="M18 1L26 15H10Z" />
            <path fill="#88daff" d="M10 15H26L18 41Z" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            width="26"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={event.kind === 'success' ? 'M4 13l5 5 11-12' : 'M12 5v9m0 5v.1'} />
          </svg>
        )}
      </div>
    </div>
  )
}

function Card({
  event,
  remaining,
  dismiss,
}: {
  event: LearningEvent
  remaining: number
  dismiss: () => void
}) {
  const variant = variants[event.kind]
  const motion = motionEnabled()
  const duration = event.kind === 'success' ? 3400 : 5600
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [blocked, setBlocked] = useState(
    () => document.hidden || !!document.querySelector('dialog[open]'),
  )
  const [leaving, setLeaving] = useState(false)
  const paused = hover || focus || blocked
  useEffect(() => {
    const check = () => setBlocked(document.hidden || !!document.querySelector('dialog[open]'))
    const observer = new MutationObserver(check)
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['open'],
      subtree: true,
      childList: true,
    })
    document.addEventListener('visibilitychange', check)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  const clock = useRef(duration)
  useEffect(() => {
    if (paused || leaving) return
    const start = performance.now()
    const timeout = setTimeout(() => setLeaving(true), clock.current)
    return () => {
      clearTimeout(timeout)
      clock.current -= performance.now() - start
    }
  }, [clock, paused, leaving])
  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(
      dismiss,
      motion && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 210 : 0,
    )
    return () => clearTimeout(timer)
  }, [leaving, dismiss, motion])
  return (
    <div
      className={styles.card}
      data-kind={event.kind}
      data-motion={motion}
      data-leaving={leaving}
      data-paused={paused}
      style={{ '--duration': duration + 'ms' } as CSSProperties}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setHover(true)
      }}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
    >
      <div className={styles.glints} aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={{ '--i': i } as CSSProperties} />
        ))}
      </div>
      <Emblem event={event} />
      <div
        className={styles.message}
        role={event.kind === 'error' ? 'alert' : 'status'}
        aria-atomic="true"
      >
        <div className={styles.label}>{variant.label}</div>
        <strong>
          {event.kind === 'reward'
            ? '+' + event.crystals + ' ' + crystalWord(event.crystals)
            : event.title}
        </strong>
        <p>
          {event.kind === 'reward' ? event.title + ' · ' : ''}
          {event.detail}
        </p>
      </div>
      <Mascot className={styles.lumi} state={variant.pose} motion={motion} />
      <button
        className={styles.close}
        aria-label="Закрыть уведомление"
        onClick={() => setLeaving(true)}
      >
        ×
      </button>
      <div className={styles.timer} />
      {remaining > 0 && <span className={styles.count}>Ещё {remaining}</span>}
    </div>
  )
}
const plural = new Intl.PluralRules('ru')
function crystalWord(value: number) {
  const form = plural.select(value)
  return form === 'one' ? 'кристалл' : form === 'few' ? 'кристалла' : 'кристаллов'
}
