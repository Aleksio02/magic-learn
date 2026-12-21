import { useMediaQuery } from '../../shared/ui/useMediaQuery'
import { useClient, useSession } from '../../bindings/learning'
import { Resource } from '../../features/learning/Resource'
import type { AtlasView } from '../../services/contracts/learning'
import { ResponsivePanel } from '../../shared/ui/ResponsivePanel'
import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { statuses } from '../../domain/atlas/stats'
import { motionEnabled } from '../../services/preferences'
import { Sky } from './Sky'
import { SkillPanel } from './SkillPanel'
import styles from './Atlas.module.css'

export default function AtlasPage() {
  const [demo, setDemo] = useState(false)
  const client = useClient()
  const load = useCallback((signal: AbortSignal) => client.atlas(demo, signal), [client, demo])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const narrow = useMediaQuery('(max-width:650px)')
  const [listMode, setList] = useState<boolean>()
  const list = listMode ?? narrow
  return (
    <Resource key={String(demo)} load={load}>
      {(view) => (
        <Atlas
          {...{ view, demo, setDemo, search, setSearch, filter, setFilter, list, setList }}
        />
      )}
    </Resource>
  )
}
function Atlas({
  view,
  demo,
  setDemo,
  search,
  setSearch,
  filter,
  setFilter,
  list,
  setList,
}: {
  view: AtlasView
  demo: boolean
  setDemo: (v: boolean) => void
  search: string
  setSearch: (v: string) => void
  filter: string
  setFilter: (v: string) => void
  list: boolean
  setList: (v: boolean) => void
}) {
  const session = useSession()
  const [params, change] = useSearchParams()
  const { skills, stats, now, mastered } = view
  const defaultSkill = useMediaQuery('(min-width:1200px)') ? 'loops' : ''
  const selected = params.get('skill') ?? defaultSkill
  const index = skills.findIndex((s) => s.id === selected)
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
      if (event.key === 'Escape' && !document.querySelector('dialog[open]'))
        change({ skill: '' }, { replace: true })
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
            {session.mode === 'demo' ? 'Демо курса' : 'Python'} · {mastered} из {skills.length}{' '}
            освоено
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
              {demo ? 'К занятиям' : 'Пример'}
            </button>
          </div>
          <p className={styles.note}>
            {demo
              ? 'Пример истории · реальные занятия учитываются отдельно'
              : view.hasActivity
                ? 'Звёзды связаны с заданиями и главами гримуара.'
                : 'Выбери звезду. История начнётся с нового занятия. Нажми «Пример», чтобы посмотреть историю.'}
          </p>
          {matches.length ? (
            <Sky
              skills={skills}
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
          <ResponsivePanel label="Карточка навыка" close={() => pick('')}>
            <SkillPanel
              key={selected + demo}
              skill={skills[index]}
              stats={stats[index]}
              now={now}
              view={view}
              motion={motion}
              demo={demo}
              pick={pick}
              close={() => pick('')}
            />
          </ResponsivePanel>
        )}
      </div>
    </main>
  )
}
