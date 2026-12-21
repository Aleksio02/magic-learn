import { AtlasGrid, Constellation } from './Atlas'
import { coordinates, starPositions as stars } from './starMap'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useClient } from '../../bindings/learning'
import styles from './BridgeLevel.module.css'

const starter = 'for i in range(2):\n    link(stars[i], stars[i + 1])'
const setup = `points = ${JSON.stringify(coordinates)}
stars = list(range(len(points)))
_bridge = []
def link(a, b):
    if a not in stars or b not in stars or abs(a-b) != 1:
        raise ValueError("Можно соединить только соседние звёзды")
    if len(_bridge) >= 60:
        raise ValueError("Слишком много нитей")
    _bridge.append([a,b])
`
type Thread = [number, number]
type Phase = 'ready' | 'loading' | 'auto' | 'step' | 'done'

export function BridgeLevel() {
  const client = useClient()
  const [atlas, setAtlas] = useState(false)
  const [selected, setSelected] = useState(0)
  const [code, setCode] = useState(starter)
  const [threads, setThreads] = useState<Thread[]>([])
  const [shown, setShown] = useState(0)
  const [phase, setPhase] = useState<Phase>('ready')
  const [feedback, setFeedback] = useState('')
  const [log, setLog] = useState('')
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  const drawn = threads.slice(0, shown)
  const edges = new Set(drawn.map(([a, b]) => Math.min(a, b)))
  let reached = 0
  while (reached < stars.length - 1 && edges.has(reached)) reached++
  const won = phase === 'done' && reached === 4
  useEffect(() => {
    if (phase !== 'auto') return
    const timer = window.setTimeout(
      () => {
        if (shown < threads.length) setShown(shown + 1)
        else setPhase('done')
      },
      shown === 0 ? 240 : 720,
    )
    return () => clearTimeout(timer)
  }, [phase, shown, threads.length])

  async function cast(mode: 'auto' | 'step') {
    if (controller.current) return
    const request = new AbortController()
    controller.current = request
    setPhase('loading')
    setShown(0)
    setThreads([])
    setFeedback('')
    setLog('')
    try {
      const text = await client.preview(
        setup + '\n' + code + '\nimport json\nprint("\\nBRIDGE:"+json.dumps(_bridge))',

        request.signal,
      )
      const marker = text.lastIndexOf('BRIDGE:')
      const events: unknown = JSON.parse(text.slice(marker + 7))
      if (
        !Array.isArray(events) ||
        events.length > 60 ||
        !events.every(
          (pair) =>
            Array.isArray(pair) &&
            pair.length === 2 &&
            pair.every((v) => Number.isInteger(v) && v >= 0 && v < 5) &&
            Math.abs(pair[0] - pair[1]) === 1,
        )
      )
        throw new Error('Не удалось прочитать команды моста.')
      setLog(text.slice(0, marker).trim())
      setThreads(events)
      setShown(mode === 'step' && events.length ? 1 : 0)
      setPhase(events.length ? mode : 'done')
    } catch (error) {
      if (!request.signal.aborted) {
        setFeedback(String(error))
        setPhase('ready')
      }
    } finally {
      controller.current = null
    }
  }
  function step() {
    if (phase !== 'step') {
      void cast('step')
      return
    }
    const next = Math.min(shown + 1, threads.length)
    setShown(next)
    if (next === threads.length) setPhase('done')
  }
  const last = drawn.at(-1)
  const status =
    feedback ||
    (won
      ? 'Мост готов! Над замком зажглось созвездие 27.'
      : phase === 'done'
        ? `Мост обрывается у звезды ${reached}. До берега ещё ${4 - reached} перехода. Измени цикл и попробуй снова.`
        : phase === 'loading'
          ? 'Читаем заклинание…'
          : last
            ? `Нить ${shown}: звезда ${last[0]} → звезда ${last[1]}`
            : 'Лисёнок ждёт у первой звезды.')
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header>
          <Link to="/map">← Карта уровней</Link>
          <span>✦ Уровень 1</span>
        </header>
        <h1>Мост через туман</h1>
        <p className={styles.intro}>
          Соедини пять звёзд золотой нитью, чтобы лисёнок перешёл на другой берег.
        </p>
        <section className={styles.stage} aria-label="Звёздный мост">
          <div className={styles.instrument}>
            <button type="button" aria-pressed={atlas} onClick={() => setAtlas(!atlas)}>
              ⌖ Астролябия
            </button>
            <span aria-live="polite">
              {atlas
                ? `Звезда ${selected} · x = ${coordinates[selected][0]} · y = ${coordinates[selected][1]}`
                : 'Исследуй координаты звёзд'}
            </span>
          </div>
          <svg
            viewBox="0 0 900 280"
            role="group"
            aria-label={`Соединено переходов: ${edges.size} из 4`}
          >
            <defs>
              <radialGradient id="atlas-light">
                <stop stopColor="#ffe093" stopOpacity=".4" />
                <stop offset="1" stopColor="#c294ff" stopOpacity="0" />
              </radialGradient>
              <filter id="thread-glow" x="-30%" y="-70%" width="160%" height="240%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>
            <image href="/island-1.svg" x="9" y="135" width="190" height="132" />
            <image href="/island-4.svg" x="695" y="115" width="200" height="140" />
            {atlas && <AtlasGrid selected={selected} />}
            {won && <Constellation />}
            {stars.slice(1).map(([x, y], i) => {
              const [sx, sy] = stars[i]
              const path = `M${sx} ${sy} Q${(sx + x) / 2} ${(sy + y) / 2 + 26} ${x} ${y}`
              return (
                <g key={i}>
                  <path d={path} className={styles.guide} />
                  {edges.has(i) && (
                    <>
                      <path d={path} className={styles.glow} filter="url(#thread-glow)" />
                      <path d={path} pathLength="1" className={styles.thread} />
                    </>
                  )}
                </g>
              )
            })}
            {stars.map(([x, y], i) => (
              <g
                key={i}
                transform={`translate(${x} ${y})`}
                className={styles.starTarget}
                role="button"
                tabIndex={0}
                aria-label={`Исследовать звезду ${i}`}
                onClick={() => {
                  setAtlas(true)
                  setSelected(i)
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setAtlas(true)
                    setSelected(i)
                  }
                }}
              >
                <circle r="21" fill="transparent" />
                <circle r="13" fill="#26203b" stroke={i <= reached ? '#faca82' : '#9689b7'} />
                <path
                  d="M0-10Q2-2 10 0Q2 2 0 10Q-2 2-10 0Q-2-2 0-10Z"
                  fill={i <= reached ? '#ffda88' : '#b8a7d3'}
                />
                <text y="33" textAnchor="middle">
                  {i}
                </text>
              </g>
            ))}
            <g
              className={styles.traveller}
              style={{
                transform: `translate(${stars[reached][0]}px,${stars[reached][1]}px)`,
              }}
            >
              <image href="/bridge-fox.svg" x="-39" y="-89" width="78" height="82" />
            </g>
          </svg>
          <p role="status">{status}</p>
        </section>
        <div className={styles.desk}>
          <section className={styles.book}>
            <h2>Книга заклинаний</h2>
            <code>link(a, b)</code>
            <p>
              Создаёт нить между соседними звёздами. Их номера в списке <code>stars</code> — от
              0 до 4.
            </p>
            <p>
              Запусти готовый цикл. Он построит начало моста. Что нужно изменить, чтобы дойти
              до конца?
            </p>
            <p>
              Астролябия показывает координаты звезды. В Python та же пара доступна как{' '}
              <code>points[i]</code>. Попробуй <code>print(points[0])</code>.
            </p>
            <details>
              <summary>✧ Подсказка</summary>
              <p>
                Между пятью звёздами четыре промежутка. Столько раз должен выполниться цикл.
              </p>
            </details>
          </section>
          <section className={styles.editor}>
            <h2>
              <span>✦</span> Заклинание <small>Python</small>
            </h2>
            <textarea
              aria-label="Код заклинания"
              spellCheck={false}
              value={code}
              disabled={phase === 'loading'}
              onChange={(e) => {
                setCode(e.target.value)
                setPhase('ready')
                setShown(0)
                setThreads([])
                setFeedback('')
                setLog('')
              }}
            />
            <div className={styles.actions}>
              <button disabled={phase === 'loading'} onClick={() => cast('auto')}>
                ✦ Сотворить
              </button>
              <button disabled={phase === 'loading' || phase === 'auto'} onClick={step}>
                {phase === 'step' ? 'Следующий шаг →' : 'По шагам'}
              </button>
            </div>
            {log && <pre>{log}</pre>}
          </section>
        </div>
      </div>
    </main>
  )
}
