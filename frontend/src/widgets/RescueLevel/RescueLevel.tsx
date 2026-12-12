import { usePracticeLog } from '../../features/tracking/usePracticeLog'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import type { MascotState } from '../../shared/ui/Mascot/Face'
import { motionEnabled } from '../../services/preferences'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { deployRescue } from '../../services/rescue'
import { score, sectors } from '../../domain/rescue/sectors'
import { Radar } from './Radar'
import styles from './RescueLevel.module.css'

const starter = `def choose_site(sites, crews, radius):
    # sites: (x, y), crews: (x, y, people)
    # Пока диспетчер всегда выбирает первую площадку.
    return 0`
export function RescueLevel() {
  const tracker = usePracticeLog(1)
  const [sectorId, setSectorId] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [code, setCode] = useState(starter)
  const [report, setReport] = useState('')
  const [reaction, setReaction] = useState<MascotState>('idle')
  const [busy, setBusy] = useState(false)
  const active = useRef<AbortController | null>(null)
  useEffect(() => () => active.current?.abort(), [])
  const sector = sectors[sectorId]
  async function deploy(all: boolean) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setReport('Устанавливаем связь…')
    try {
      const result = await deployRescue(code, sectorId, all, controller.signal)
      tracker.log(
        all ? (result.passed ? 'passed' : 'failed') : 'run',
        result.report,
        all ? code : undefined,
      )
      setChoice(result.choice)
      setReaction(result.passed ? 'celebration' : all ? 'thinking' : 'reading')
      setReport(result.report + (result.passed ? '\n✦ Задание пройдено!' : ''))
    } catch (e) {
      if (!controller.signal.aborted)
        tracker.log('error', e instanceof Error ? e.message : undefined, code)
      setReaction(controller.signal.aborted ? 'idle' : 'surprised')
      setReport(e instanceof Error ? e.message : 'Ошибка запуска Python.')
    } finally {
      active.current = null
      setBusy(false)
    }
  }
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header>
          <Link to="/map">← Карта уровней</Link>
          <span>✦ Уровень 1</span>
        </header>
        <h1>Поисковая смена</h1>
        <p className={styles.lead}>
          После бури экипажи потеряли связь. Можно развернуть одну радиовышку. Подключи как
          можно больше людей.
        </p>
        <div className={styles.dashboard}>
          <section data-tour="radar" className={styles.screen}>
            <div className={styles.bar}>
              <label>
                Сектор{' '}
                <select
                  disabled={busy}
                  value={sectorId}
                  onChange={(e) => {
                    setSectorId(Number(e.target.value))
                    setChoice(null)
                    setReport('')
                    setReaction('idle')
                  }}
                >
                  {sectors.map((s, i) => (
                    <option key={s.name} value={i}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <span>R = {sector.radius} км</span>
            </div>
            <Radar sector={sector} choice={choice} onSelect={setChoice} />
            <div className={styles.readout}>
              <span>◇ Экипаж · число людей</span>
              <strong aria-live="polite">
                {choice === null
                  ? 'Выбери площадку на радаре'
                  : `Площадка ${choice} · на связи ${score(sector, choice)} чел.`}
              </strong>
            </div>
          </section>
          <section className={styles.brief}>
            <Mascot
              className={styles.fox}
              motion={motionEnabled()}
              state={busy ? 'thinking' : reaction}
            />
            <h2>Приказ диспетчера</h2>
            <p>
              Разведай площадки на радаре. Затем напиши{' '}
              <code>choose_site(sites, crews, radius)</code>, чтобы программа сама выбирала
              вышку в любом секторе.
            </p>
            <p>
              Верни индекс площадки с максимальным числом людей в радиусе связи. Граница круга
              входит в зону. При равенстве верни меньший индекс.
            </p>
            <details>
              <summary>Данные сектора</summary>
              <pre>{`sites = ${JSON.stringify(sector.sites)}\ncrews = ${JSON.stringify(sector.crews)}\nradius = ${sector.radius}`}</pre>
              <p>Площадка — [x, y]. Экипаж — [x, y, число людей]. Координаты в километрах.</p>
            </details>
            <details onToggle={tracker.hint}>
              <summary>Подсказка к алгоритму</summary>
              <p>
                Перебери площадки через enumerate. Для каждой обнули счётчик и перебери
                экипажи. Если dx² + dy² ≤ radius², прибавь число людей. Обновляй лучший индекс
                только при строгом улучшении.
              </p>
            </details>
          </section>
        </div>
        <section className={styles.editor}>
          <h2>
            Программа диспетчера <small>Python</small>
          </h2>
          <textarea
            data-tour="code"
            aria-label="Программа диспетчера"
            spellCheck={false}
            value={code}
            disabled={busy}
            onChange={(e) => {
              setCode(e.target.value)
              setReport('')
              setReaction('idle')
            }}
          />
          <div data-tour="run" className={styles.actions}>
            <button disabled={busy} onClick={() => deploy(false)}>
              ◉ Развернуть вышку
            </button>
            <button disabled={busy} onClick={() => deploy(true)}>
              Проверить все секторы
            </button>
            {busy && <button onClick={() => active.current?.abort()}>Остановить</button>}
          </div>
          {report && <pre role="status">{report}</pre>}
        </section>
      </div>
    </main>
  )
}
