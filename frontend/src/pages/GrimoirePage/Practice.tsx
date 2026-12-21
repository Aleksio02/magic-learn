import { useDraft } from '../../features/drafts/useDraft'
import { DraftBar, ResultNotice } from '../../features/drafts/DraftBar'
import { usePracticeClock } from '../../features/learning/usePracticeClock'
import { useEffect, useRef, useState } from 'react'
import { useClient } from '../../bindings/learning'
import type { Lesson } from '../../services/grimoire'
import styles from './GrimoirePage.module.css'

export function Practice({ chapter }: { chapter: Lesson }) {
  const client = useClient()
  const takeSeconds = usePracticeClock()
  const draft = useDraft('chapter', chapter.id, chapter.example)
  const { code, setCode } = draft
  const [output, setOutput] = useState('')
  const [running, setRunning] = useState(false)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => () => controller.current?.abort(), [])

  async function run() {
    if (controller.current) return
    draft.markRun()
    const request = new AbortController()
    controller.current = request
    setRunning(true)
    setOutput('Запускаем Python…')
    try {
      const result = await client.example(chapter.id, code, takeSeconds(), request.signal)
      setOutput(result || 'Программа завершилась без вывода.')
    } catch (error) {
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
        </header>
        <DraftBar draft={draft} busy={running} />
        <textarea
          aria-label="Код Python"
          spellCheck={false}
          autoCapitalize="off"
          wrap="off"
          readOnly={running}
          rows={Math.max(6, code.split('\n').length)}
          value={code}
          onChange={(event) => {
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
      <ResultNotice stale={draft.stale} />
      {!draft.stale && (
        <pre aria-live="polite">{output || 'Здесь появится результат запуска'}</pre>
      )}
    </section>
  )
}
