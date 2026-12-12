import { Mascot } from '../../shared/ui/Mascot/Mascot'
import { motionEnabled } from '../../services/preferences'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { grimoire, type Lesson, type Mark } from '../../services/grimoire'
import { Practice } from './Practice'
import { Contents } from './Contents'
import styles from './GrimoirePage.module.css'

const numbers = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

export default function GrimoirePage() {
  const [params, setParams] = useSearchParams()
  const [chapters, setChapters] = useState<Lesson[]>([])
  const [contents, setContents] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [direction, setDirection] = useState('')
  const page = useRef<HTMLElement>(null)

  useEffect(() => {
    let active = true
    grimoire
      .load()
      .then((data) => {
        if (active) setChapters(data)
      })
      .catch(() => {
        if (active) setError('Не удалось открыть гримуар. Обнови страницу.')
      })
    return () => {
      active = false
    }
  }, [])

  const index = Math.max(
    0,
    chapters.findIndex((item) => item.id === params.get('chapter')),
  )
  const chapter = chapters[index]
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
    setError('')
    const value = !chapter[mark]
    try {
      await grimoire.setMark(chapter.id, mark, value)
      setChapters((items) =>
        items.map((item) => (item.id === chapter.id ? { ...item, [mark]: value } : item)),
      )
    } catch {
      setError('Не удалось сохранить отметку. Попробуй ещё раз.')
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
      {error && <p role="alert">{error}</p>}
      {!chapter && !error && <p>Открываем книгу…</p>}
      {chapter && (
        <>
          <div className={styles.book}>
            <nav aria-label="Главы" data-tour="chapters" className={styles.tabs}>
              {chapters.map((item, i) => (
                <button
                  key={item.id}
                  title={item.title}
                  aria-label={item.title}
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
