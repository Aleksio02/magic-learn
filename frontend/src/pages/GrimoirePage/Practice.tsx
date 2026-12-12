import { usePracticeLog } from '../../features/tracking/usePracticeLog'
import { useEffect, useRef, useState } from 'react'
import { executePython } from '../../services/practice'
import type { Lesson } from '../../services/grimoire'
import styles from './GrimoirePage.module.css'

export function Practice({ chapter }: { chapter: Lesson }) {
  const tracker = usePracticeLog(chapter.id)
  const [code, setCode] = useState(chapter.example)
  const [output, setOutput] = useState('')
  const [running, setRunning] = useState(false)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => () => controller.current?.abort(), [])

  async function run() {
    if (controller.current) return
    const request = new AbortController()
    controller.current = request
    setRunning(true)
    setOutput('Запускаем Python…')
    try {
      const [result] = await executePython(code, [[]], request.signal)
      tracker.log('example')
      setOutput(result || 'Программа завершилась без вывода.')
    } catch (error) {
      if (!request.signal.aborted)
        tracker.log('error', error instanceof Error ? error.message : undefined)
      setOutput(error instanceof Error ? error.message : 'Ошибка выполнения')
    } finally {
      controller.current = null
      setRunning(false)
    }
  }

  return (
    <section className={styles.practice}>
      <h3>Практика</h3>
      <p>{chapter.challenge}</p>
      <div className={styles.editor}>
        <header>
          <strong>Python</strong>
          <button
            disabled={running}
            onClick={() => {
              setCode(chapter.example)
              setOutput('')
            }}
          >
            ↺ Сбросить
          </button>
        </header>
        <textarea
          aria-label="Код Python"
          spellCheck={false}
          autoCapitalize="off"
          wrap="off"
          readOnly={running}
          rows={Math.max(6, code.split('\n').length)}
          value={code}
          onChange={(event) => {
            setOutput('')
            setCode(event.target.value)
          }}
        />
        <footer>
          <button onClick={running ? () => controller.current?.abort() : run}>
            {running ? '■ Остановить' : '▶ Запустить'}
          </button>
        </footer>
      </div>
      <strong>Вывод</strong>
      <pre aria-live="polite">{output || 'Здесь появится результат запуска'}</pre>
    </section>
  )
}
