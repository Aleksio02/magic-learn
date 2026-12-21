import { useState, useRef, useLayoutEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { tutorials, type TourName } from '../../services/onboarding'
import { motionEnabled } from '../../services/preferences'
import { useClient, useSession } from '../../bindings/learning'

import { Mascot } from '../../shared/ui/Mascot/Mascot'
import { tours, tourFor, introPath } from './steps'
import { useSpotlight, findTarget } from './useSpotlight'
import styles from './Guide.module.css'

export function Guide({ path }: { path: string }) {
  const session = useSession()
  const [closed, setClosed] = useState(false)
  const { search } = useLocation()
  if (path === '/atlas' && new URLSearchParams(search).get('skill')) return null
  if (closed || session.mode === 'demo') return null
  const name = tourFor(path)
  if (!name) return null
  const saved = tutorials.step(name)
  if (saved === null) return null
  const index = Math.max(
    0,
    tours[name].findIndex((s) => s.id === saved),
  )
  if (name === 'intro' && introPath(tours.intro[index].id) !== path) {
    if (path === '/map') return null
    return <Tour dismiss={() => setClosed(true)} name={name} initial={1} />
  }
  return <Tour dismiss={() => setClosed(true)} name={name} initial={index} />
}

function Tour({
  name,
  initial,
  dismiss,
}: {
  dismiss: () => void
  name: TourName
  initial: number
}) {
  const navigate = useNavigate()
  const steps = tours[name]
  const [index, setIndex] = useState(initial)
  const profile = useSession().identity
  const client = useClient()
  const [nickname, setNickname] = useState(profile.name === 'Юный маг' ? '' : profile.name)
  const [code, setCode] = useState(tutorials.draft)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const job = useRef<AbortController | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const step = steps[index]
  const { card, light } = useSpotlight(step.target)
  const spell = step.id === 'spell'
  const hello = step.id === 'hello'
  const spark = step.id === 'spark'
  const action = step.action ?? (index === steps.length - 1 ? 'Понятно' : 'Дальше')
  const motion = motionEnabled()
  useLayoutEffect(() => {
    const modal = dialog.current!
    modal.showModal()
    return () => {
      job.current?.abort()
      modal.close()
    }
  }, [])
  useLayoutEffect(() => {
    const panel = card.current!
    panel.scrollTo(0, 0)
    panel.querySelector<HTMLElement>(spell ? 'textarea' : 'h2')?.focus({ preventScroll: true })
  }, [index, card, spell])

  function finish(skip: boolean) {
    job.current?.abort()
    tutorials.finish(name)
    dialog.current?.close()
    dismiss()
    if (!skip && step.id === 'island') findTarget('island')?.click()
  }
  function move(next: number) {
    job.current?.abort()
    setBusy(false)
    setError('')
    const destination = steps[next]
    if (!destination) return finish(false)
    tutorials.save(name, destination.id)
    if (name === 'intro' && introPath(destination.id) !== introPath(step.id)) {
      void navigate(introPath(destination.id), { replace: true })
    } else setIndex(next)
  }
  async function advance() {
    if (busy) return
    if (hello && nickname.trim()) {
      const controller = new AbortController()
      job.current = controller
      setBusy(true)
      try {
        await client.saveIdentity(
          { name: nickname, portrait: profile.portrait },
          controller.signal,
        )
        if (controller.signal.aborted) return
      } catch {
        if (!controller.signal.aborted) setError('Не удалось сохранить имя. Попробуй ещё раз.')
        return
      } finally {
        setBusy(false)
      }
    }
    if (spell) {
      tutorials.saveDraft(code)
      const controller = new AbortController()
      job.current = controller
      setBusy(true)
      setError('')
      try {
        const { output, passed } = await client.introduction(code, controller.signal)
        if (controller.signal.aborted) return
        if (!passed) {
          setError(
            'Вывод: ' +
              (output.trim() || 'пусто') +
              '. Проверь текст, пробелы и знак в конце.',
          )
          return
        }
      } catch (e) {
        if (!controller.signal.aborted)
          setError(
            e instanceof Error ? e.message : 'Не удалось запустить Python. Попробуй ещё раз.',
          )
        return
      } finally {
        if (!controller.signal.aborted) setBusy(false)
      }
    }
    move(index + 1)
  }
  const clickable = step.id === 'course' || step.id === 'island'
  return (
    <dialog
      ref={dialog}
      className={styles.guide}
      data-motion={motion}
      aria-labelledby="tour-title"
      aria-describedby="tour-text"
      onCancel={(e) => {
        e.preventDefault()
        finish(true)
      }}
    >
      <div ref={light} className={styles.light}>
        {clickable && (
          <button aria-label={action + ' в подсвеченной области'} onClick={advance} />
        )}
      </div>
      <section ref={card} className={styles.card}>
        <header>
          <span>
            ✦ Люми · {index + 1} из {steps.length}
          </span>
          <button onClick={() => finish(true)}>Пропустить</button>
        </header>
        <div className={styles.track}>
          <i style={{ width: (100 * (index + 1)) / steps.length + '%' }} />
        </div>
        <div className={styles.message} key={step.id}>
          <Mascot
            className={styles.fox}
            motion={motion}
            state={spark || hello ? 'celebration' : spell ? 'thinking' : 'idle'}
            pointing={!!step.target}
          />
          <div>
            <h2 id="tour-title" tabIndex={-1}>
              {step.title}
            </h2>
            <p id="tour-text">{step.text}</p>
          </div>
        </div>
        {hello && (
          <label>
            Как тебя называть? <small>Необязательно</small>
            <input
              maxLength={24}
              placeholder="Юный маг"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void advance()
              }}
            />
          </label>
        )}
        {spell && (
          <>
            <textarea
              aria-label="Код Python"
              spellCheck={false}
              rows={2}
              value={code}
              readOnly={busy}
              onFocus={(e) => {
                if (code === 'print("")') e.target.setSelectionRange(7, 7)
              }}
              onChange={(e) => {
                setCode(e.target.value)
                tutorials.saveDraft(e.target.value)
                setError('')
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') void advance()
              }}
            />
            {error && <output role="alert">{error}</output>}
            <button
              className={styles.example}
              disabled={busy}
              onClick={() => {
                setCode('print("Привет, Magic Learn!")')
                setError('')
              }}
            >
              Вставить пример
            </button>
            <button
              className={styles.example}
              onClick={() => {
                tutorials.skipExercise()
                move(index + 2)
              }}
            >
              Без разминки
            </button>
          </>
        )}
        {spark && <div className={styles.reward}>✦ Привет, Magic Learn! ✦</div>}
        <footer>
          {index > 0 && (
            <button
              onClick={() =>
                move(index - (step.id === 'island' && tutorials.skippedExercise() ? 2 : 1))
              }
            >
              ← Назад
            </button>
          )}
          <button className={styles.gold} onClick={advance} disabled={busy}>
            {busy ? 'Запускаю…' : action}
          </button>
        </footer>
      </section>
    </dialog>
  )
}
