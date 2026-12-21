import { useClient } from '../../bindings/learning'
import { Resource } from '../../features/learning/Resource'
import type { ExerciseTask } from '../../services/contracts/learning'
import { usePractice } from '../../features/learning/usePractice'
import { useDraft } from '../../features/drafts/useDraft'
import { DraftBar, ResultNotice } from '../../features/drafts/DraftBar'
import { motionEnabled } from '../../services/preferences'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import type { MascotState } from '../../shared/ui/Mascot/Face'
import { RescueLevel } from '../../widgets/RescueLevel/RescueLevel'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import styles from './TaskPage.module.css'

function Workspace({ exercise }: { exercise: ExerciseTask }) {
  const { level, starter, recall } = exercise
  const draft = useDraft('level', level, starter, recall)
  const practice = usePractice(exercise, draft)
  const { code, setCode } = draft
  const [output, setOutput] = useState('')
  const [reaction, setReaction] = useState<MascotState>('idle')
  const [busy, setBusy] = useState(false)
  const [scroll, setScroll] = useState(0)
  const running = useRef<AbortController | null>(null)
  useEffect(() => () => running.current?.abort(), [])
  async function run(check: boolean) {
    if (running.current) return
    draft.markRun()
    const controller = new AbortController()
    running.current = controller
    setReaction('idle')
    setBusy(true)
    setOutput(check ? 'Проверяем решение…' : 'Запускаем Python…')
    try {
      const result = await practice.execute(code, check, controller.signal)
      if (check) setReaction(result.passed ? 'celebration' : 'thinking')
      setOutput(result.text)
    } catch (error) {
      setReaction(controller.signal.aborted ? 'idle' : 'surprised')
      setOutput(error instanceof Error ? error.message : 'Ошибка выполнения.')
    } finally {
      running.current = null
      setBusy(false)
    }
  }
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link to="/map">← Карта уровней</Link>
        <span>✦ Уровень {level}</span>
      </header>
      <div className={styles.workspace}>
        <article data-tour="lesson" className={styles.lesson}>
          <span className={styles.book} aria-hidden="true">
            ❖
          </span>
          <h1>{exercise.title}</h1>
          <p>{exercise.instruction}</p>
          <h2>Пример</h2>
          <code>{exercise.example}</code>
          <p>
            Результат: <strong>{exercise.answer}</strong>
          </p>
          <details
            key={draft.attempt}
            onToggle={(e) => {
              if (e.currentTarget.open) {
                void practice.openHint()
              }
            }}
          >
            <summary>✧ Подсказка</summary>
            <p>{practice.hint}</p>
          </details>
        </article>
        <section className={styles.editor} aria-label="Редактор Python">
          <div className={styles.tab}>
            <span>◆</span> main.py
          </div>
          <DraftBar draft={draft} busy={busy} />
          {recall && (
            <p className={styles.recall}>
              Сначала ответь про себя. {exercise.prompt} Реши заново без подсказки. Основной
              черновик не изменится.
            </p>
          )}
          <div className={styles.source}>
            <div className={styles.numbers} aria-hidden="true">
              <div style={{ transform: `translateY(-${scroll}px)` }}>
                {code.split('\n').map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
            </div>
            <textarea
              data-tour="code"
              aria-label="Код Python"
              autoCapitalize="off"
              spellCheck={false}
              wrap="off"
              value={code}
              onScroll={(e) => setScroll(e.currentTarget.scrollTop)}
              onChange={(e) => {
                setCode(e.target.value)
              }}
            />
          </div>
        </section>
        <div data-tour="run" className={styles.actions}>
          <button disabled={busy} onClick={() => run(false)}>
            ▶ Запустить
          </button>
          <button disabled={busy} onClick={() => run(true)}>
            ✓ Проверить
          </button>
          {busy && <button onClick={() => running.current?.abort()}>Остановить</button>}
          {!busy && !draft.stale && output && (
            <button
              className={styles.showResult}
              onClick={() => {
                const result = document.getElementById('result')
                result?.scrollIntoView({ block: 'nearest' })
                result?.focus({ preventScroll: true })
              }}
            >
              К результату ↓
            </button>
          )}
          <Mascot
            motion={motionEnabled()}
            className={styles.fox}
            state={busy ? 'thinking' : draft.stale ? 'idle' : reaction}
          />
        </div>
        <section tabIndex={-1} id="result" data-tour="output" className={styles.console}>
          <h2>
            <span>›_</span> Консоль
          </h2>
          <ResultNotice stale={draft.stale} />
          {!draft.stale && (
            <pre aria-live="polite">{output || 'Здесь появится результат запуска.'}</pre>
          )}
        </section>
      </div>
    </main>
  )
}
export default function TaskPage() {
  const level = Number(useParams().taskId)
  const [params] = useSearchParams()
  const client = useClient()
  const review = params.get('review') === '1'
  const load = useCallback(
    (signal: AbortSignal) => client.task(level, review, signal),
    [client, level, review],
  )
  return (
    <Resource key={level + '-' + review} load={load}>
      {(task) =>
        !task ? (
          <Navigate to="/locked" replace />
        ) : task.kind === 'rescue' ? (
          <RescueLevel task={task} />
        ) : (
          <Workspace exercise={task} />
        )
      }
    </Resource>
  )
}
