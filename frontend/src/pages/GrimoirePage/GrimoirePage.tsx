import { useNotify, localEventId } from '../../bindings/notifications'
import { Resource } from '../../features/learning/Resource'
import { useClient } from '../../bindings/learning'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import { motionEnabled } from '../../services/preferences'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { lastChapter, rememberChapter, type Lesson, type Mark } from '../../services/grimoire'
import { Practice } from './Practice'
import { Contents } from './Contents'
import styles from './GrimoirePage.module.css'

const numbers = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

export default function GrimoirePage() {
  return <Resource load={useClient().chapters}>{(items) => <Book initial={items} />}</Resource>
}
function Book({ initial }: { initial: Lesson[] }) {
  const client = useClient()
  const pending = useRef<AbortController | null>(null)
  const [params, setParams] = useSearchParams()
  const [chapters, setChapters] = useState(initial)
  const [contents, setContents] = useState(false)
  const notify = useNotify()
  const [saving, setSaving] = useState(false)
  const [direction, setDirection] = useState('')
  const page = useRef<HTMLElement>(null)

  useEffect(() => () => pending.current?.abort(), [])

  const index = Math.max(
    0,
    chapters.findIndex((item) => item.id === (params.get('chapter') ?? lastChapter())),
  )
  const chapter = chapters[index]
  useEffect(() => {
    if (chapter?.unlocked) rememberChapter(chapter.id)
  }, [chapter])
  const studied = chapters.filter((item) => item.studied).length

  function select(next: number) {
    setContents(false)
    if (!chapters[next] || index === next) return
    setDirection(next > index ? 'forward' : 'back')
    setParams({ chapter: chapters[next].id }, { replace: true })
    page.current?.scrollTo({ top: 0 })
  }

  async function toggle(mark: Mark) {
    if (saving) return
    setSaving(true)
    const value = !chapter[mark]
    try {
      const controller = new AbortController()
      pending.current = controller
      await client.mark(chapter.id, mark, value, controller.signal)
      if (controller.signal.aborted) return
      if (value)
        notify({
          id: localEventId(),
          kind: 'success',
          title: mark === 'favorite' ? 'Добавлено в избранное' : 'Глава изучена',
          detail: chapter.title,
        })
      setChapters((items) =>
        items.map((item) => (item.id === chapter.id ? { ...item, [mark]: value } : item)),
      )
    } catch {
      if (!pending.current?.signal.aborted)
        notify({
          id: localEventId(),
          kind: 'error',
          title: 'Отметка не сохранена',
          detail: 'Попробуй ещё раз.',
        })
    } finally {
      setSaving(false)
    }
  }

  return (
    <main ref={page} className={styles.library} data-motion={motionEnabled()}>
      <div className={styles.ambience} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            style={{
              top: ((i * 13) % 97) + '%',
              left: ((i * 37) % 99) + '%',
              animationDelay: -i * 0.71 + 's',
            }}
          >
            ✦
          </span>
        ))}
      </div>
      <header className={styles.toolbar}>
        <Link to="/map">← Карта</Link>
        <h1>Гримуар Python</h1>
        <button disabled={!chapter} onClick={() => setContents(true)}>
          ☰ Оглавление и поиск
        </button>
      </header>
      {!chapter && <p>Пока нет доступных глав.</p>}
      {chapter && (
        <>
          <div className={styles.book}>
            <nav aria-label="Главы" data-tour="chapters" className={styles.tabs}>
              {chapters.map((item, i) => (
                <button
                  key={item.id}
                  title={item.title}
                  aria-label={(numbers[i] ?? i + 1) + ' · ' + item.title}
                  aria-current={index === i ? 'page' : undefined}
                  onClick={() => select(i)}
                >
                  {numbers[i] ?? i + 1}
                </button>
              ))}
            </nav>
            <div key={chapter.id} className={styles.spread} data-direction={direction}>
              <article data-tour="theory" className={styles.theory}>
                <button
                  className={styles.star}
                  aria-label="В избранное"
                  aria-pressed={chapter.favorite}
                  disabled={saving}
                  onClick={() => toggle('favorite')}
                >
                  {chapter.favorite ? '★' : '☆'}
                </button>
                <small>Глава {numbers[index] ?? index + 1}</small>
                <h2>{chapter.title}</h2>
                <img src={`/island-${chapter.illustration}.svg`} alt="" />
                <h3>{chapter.topic}</h3>
                {chapter.unlocked ? (
                  <>
                    <p>{chapter.theory}</p>
                    <p className={styles.note}>{chapter.note}</p>
                    <button
                      className={styles.mark}
                      disabled={saving}
                      aria-pressed={chapter.studied}
                      onClick={() => toggle('studied')}
                    >
                      {chapter.studied ? '✓ Глава изучена' : 'Отметить как изученную'}
                    </button>
                  </>
                ) : (
                  <p>Глава откроется после прохождения уровня {chapter.unlockAfter}.</p>
                )}
              </article>
              {chapter.unlocked ? (
                <Practice chapter={chapter} />
              ) : (
                <section className={styles.lock}>
                  <img src="/logo.svg" alt="" />
                  <h3>Глава запечатана</h3>
                  <Link to="/map">К карте уровней →</Link>
                </section>
              )}
            </div>
            <Mascot
              motion={motionEnabled()}
              className={styles.fox}
              state={chapter.studied ? 'happy' : 'reading'}
            />
          </div>
          <footer className={styles.navigation}>
            <button
              disabled={!index}
              aria-label="Предыдущая глава"
              onClick={() => select(index - 1)}
            >
              ←
            </button>
            <span>
              Изучено глав {studied} / {chapters.length}
            </span>
            <button
              disabled={index === chapters.length - 1}
              aria-label="Следующая глава"
              onClick={() => select(index + 1)}
            >
              →
            </button>
          </footer>
        </>
      )}
      {contents && (
        <Contents chapters={chapters} close={() => setContents(false)} select={select} />
      )}
    </main>
  )
}
