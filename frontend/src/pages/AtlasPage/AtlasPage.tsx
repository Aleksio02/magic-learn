import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { skills } from '../../domain/atlas/skills'
import { statuses, summarize } from '../../domain/atlas/stats'
import { chapters } from '../../domain/course/chapters'
import { canPlay } from '../../domain/course/access'
import { readProgress } from '../../services/progress'
import { motionEnabled } from '../../services/preferences'
import { readActivity, exampleHistory } from '../../services/atlas'
import { Sky } from './Sky'
import { SkillPanel } from './SkillPanel'
import styles from './Atlas.module.css'

export default function AtlasPage() {
  const [params, change] = useSearchParams()
  const [now] = useState(Date.now)
  const [completed] = useState(readProgress)
  const [activity] = useState(readActivity)
  const [demo, setDemo] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const [list, setList] = useState(false)
  const selected =
    params.get('skill') ?? (matchMedia('(min-width:1200px)').matches ? 'loops' : '')
  const index = skills.findIndex((s) => s.id === selected)
  const events = demo ? exampleHistory(now) : activity
  const stats = skills.map((skill) => {
    const chapter = chapters.find((c) => c.id === skill.chapter)!
    return summarize(
      skill,
      events,
      completed >= chapter.unlockAfter || skill.levels.some((l) => canPlay(l, completed)),
      now,
    )
  })
  const matches = skills
    .filter(
      (skill, i) =>
        skill.title.toLowerCase().includes(search.trim().toLowerCase()) &&
        (!filter || stats[i].status === Number(filter)),
    )
    .map((skill) => skill.id)
  const showList = list || !!search.trim() || !!filter
  const motion = motionEnabled()
  function pick(id: string) {
    change({ skill: id }, { replace: true })
  }
  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') change({ skill: '' }, { replace: true })
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [change])
  return (
    <main className={styles.page} data-motion={motion}>
      <header>
        <Link to="/map">← Карта</Link>
        <div>
          <h1>Атлас знаний</h1>
          <span>
            Python · {stats.filter((s) => s.score >= 80).length} из {skills.length} освоено
          </span>
        </div>
        <Link to="/profile">Профиль →</Link>
      </header>
      <div className={styles.content}>
        <section className={styles.space} aria-label="Созвездия навыков">
          <div className={styles.toolbar}>
            <input
              data-tour="search"
              type="search"
              placeholder="Найти навык"
              aria-label="Найти навык"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              aria-label="Статус навыка"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="">Все навыки</option>
              {statuses.map((status, i) => (
                <option key={status} value={i}>
                  {status}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                setList(!showList)
                setFilter('')
                setSearch('')
              }}
            >
              {showList ? '✦ Созвездия' : '☰ Список'}
            </button>
            <button
              data-tour="demo"
              className={styles.demo}
              aria-pressed={demo}
              onClick={() => setDemo(!demo)}
            >
              {demo ? 'Мои данные' : 'Демо'}
            </button>
          </div>
          <p className={styles.note}>
            {demo
              ? 'Пример истории · реальные занятия учитываются отдельно'
              : activity.length
                ? 'Звёзды связаны с заданиями и главами гримуара.'
                : 'Выбери звезду. История начнётся с нового занятия. Для примера нажми «Демо».'}
          </p>
          {matches.length ? (
            <Sky
              list={showList}
              matches={matches}
              selected={selected}
              stats={stats}
              pick={pick}
            />
          ) : (
            <div className={styles.empty}>
              Нет подходящих навыков{' '}
              <button
                onClick={() => {
                  setFilter('')
                  setSearch('')
                }}
              >
                Сбросить
              </button>
            </div>
          )}
          <footer>
            <span>✦ Доступно</span>
            <span>✦ Практика</span>
            <span>✦ Освоено</span>
            <span>✦ Повторить</span>
          </footer>
        </section>
        {index >= 0 && (
          <>
            <button
              aria-label="Вернуться к звёздам"
              className={styles.shade}
              onClick={() => pick('')}
            />
            <SkillPanel
              key={selected + demo}
              skill={skills[index]}
              stats={stats[index]}
              now={now}
              completed={completed}
              motion={motion}
              demo={demo}
              pick={pick}
              close={() => pick('')}
            />
          </>
        )}
      </div>
    </main>
  )
}
