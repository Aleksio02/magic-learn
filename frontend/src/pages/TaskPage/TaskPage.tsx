import { usePracticeLog } from '../../features/tracking/usePracticeLog'
import { motionEnabled } from '../../services/preferences'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import type { MascotState } from '../../shared/ui/Mascot/Face'
import { submitExercise } from '../../services/submitExercise'
import { canPlay } from '../../domain/course/access'
import { inputs, exerciseFor } from '../../domain/course/exercises'
import { readProgress } from '../../services/progress'
import { RescueLevel } from '../../widgets/RescueLevel/RescueLevel'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { executePython } from '../../services/practice'
import styles from './TaskPage.module.css'

const starter = '# Список values уже задан\nprint(values)\n'

function Workspace({ level }: { level: number }) {
  const tracker = usePracticeLog(level)
  const exercise = exerciseFor(level)
  const [code, setCode] = useState(starter)
  const [output, setOutput] = useState('Здесь появится результат запуска.')
  const [reaction, setReaction] = useState<MascotState>('idle')
  const [busy, setBusy] = useState(false)
  const [scroll, setScroll] = useState(0)
  const running = useRef<AbortController | null>(null)
  useEffect(() => () => running.current?.abort(), [])
  async function run(check: boolean) {
    if (running.current) return
    const controller = new AbortController()
    running.current = controller
    setReaction('idle')
    setBusy(true)
    setOutput(check ? 'Проверяем решение…' : 'Запускаем Python…')
    try {
      if (!check) {
        const [output] = await executePython(code, [inputs[0]], controller.signal)
        tracker.log('run')
        setOutput(output || 'Программа завершилась без вывода.')
        return
      }
      const { passed, tests } = await submitExercise(level, code, controller.signal)
      const lines = tests.map(({ passed, expected, actual }, index) =>
        passed
          ? `✓ Тест ${index + 1} пройден`
          : `× Тест ${index + 1} · ожидалось ${expected}, получено ${actual || 'пусто'}`,
      )
      tracker.log(passed ? 'passed' : 'failed', lines.join('\n'), code)
      setReaction(passed ? 'celebration' : 'thinking')
      if (passed) lines.push('✦ Задание пройдено! Вернись на карту.')
      setOutput(lines.join('\n'))
    } catch (error) {
      if (!controller.signal.aborted)
        tracker.log('error', error instanceof Error ? error.message : undefined, code)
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
          <code>values = [{inputs[0].join(', ')}]</code>
          <p>
            Результат: <strong>{exercise.answer(inputs[0])}</strong>
          </p>
          <details onToggle={tracker.hint}>
            <summary>✧ Подсказка</summary>
            <p>{exercise.hint}</p>
          </details>
        </article>
        <section className={styles.editor} aria-label="Редактор Python">
          <div className={styles.tab}>
            <span>◆</span> main.py
          </div>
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
                setReaction('idle')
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
          <Mascot
            motion={motionEnabled()}
            className={styles.fox}
            state={busy ? 'thinking' : reaction}
          />
        </div>
        <section data-tour="output" className={styles.console}>
          <h2>
            <span>›_</span> Консоль
          </h2>
          <pre aria-live="polite">{output}</pre>
        </section>
      </div>
    </main>
  )
}
export default function TaskPage() {
  const level = Number(useParams().taskId)
  if (!canPlay(level, readProgress())) return <Navigate to="/map" replace />
  if (level === 1) return <RescueLevel />
  if (!exerciseFor(level)) return <Navigate to="/map" replace />
  return <Workspace key={level} level={level} />
}
