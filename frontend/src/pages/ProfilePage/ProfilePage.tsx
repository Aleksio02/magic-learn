import { useNotify, localEventId } from '../../bindings/notifications'
import { useMediaQuery } from '../../shared/ui/useMediaQuery'
import { useClient, useSession } from '../../bindings/learning'
import { Resource } from '../../features/learning/Resource'
import type { ProfileView, Identity as UserIdentity } from '../../services/contracts/learning'
import { tutorials } from '../../services/onboarding'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import { motionEnabled } from '../../services/preferences'
import { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { portraits } from '../../services/profile'
import { ReviewPlan } from '../../features/tracking/ReviewPlan'
import { Icon } from '../../shared/ui/Icon'
import { levels, regions } from '../../domain/course/regions'
import styles from './ProfilePage.module.css'

function Identity({ rank, initial }: { rank: string; initial: UserIdentity }) {
  const client = useClient()
  const pending = useRef<AbortController | null>(null)
  const [saving, setSaving] = useState(false)
  const notify = useNotify()
  const [failed, setFailed] = useState(false)
  useEffect(() => () => pending.current?.abort(), [])
  const dialog = useRef<HTMLDialogElement>(null)
  const [{ name, portrait }, setProfile] = useState(initial)
  return (
    <>
      <div className={styles.portrait}>
        {portrait === 'bridge-fox' ? (
          <Mascot motion={motionEnabled()} interactive className={styles.friend} />
        ) : (
          <img src={`/${portrait}.svg`} alt="" />
        )}
      </div>
      <div className={styles.identity}>
        <small>✦ Личная обсерватория</small>
        <h1>{name}</h1>
        <p>Ранг · {rank}</p>
        <button onClick={() => dialog.current?.showModal()}>Изменить профиль</button>
      </div>
      <dialog
        onClose={(event) => event.currentTarget.querySelector('form')?.reset()}
        ref={dialog}
        aria-labelledby="edit-title"
        className={styles.editor}
      >
        <form
          key={`${name}-${portrait}`}
          onSubmit={async (event) => {
            event.preventDefault()
            const fields = new FormData(event.currentTarget)
            const nextName = String(fields.get('name')).trim()
            const avatar = String(fields.get('avatar'))
            if (pending.current) return
            const controller = new AbortController()
            pending.current = controller
            setSaving(true)
            setFailed(false)
            try {
              const updated = await client.saveIdentity(
                { name: nextName, portrait: avatar },
                controller.signal,
              )
              if (!controller.signal.aborted) {
                setProfile(updated)
                notify({
                  id: localEventId(),
                  kind: 'success',
                  title: 'Профиль обновлён',
                  detail: 'Имя и аватар сохранены.',
                })
                dialog.current?.close()
              }
            } catch {
              if (!controller.signal.aborted) setFailed(true)
            } finally {
              pending.current = null
              setSaving(false)
            }
          }}
        >
          <h2 id="edit-title">Профиль мага</h2>
          <label>
            Имя
            <input name="name" required pattern=".*\S.*" maxLength={24} defaultValue={name} />
          </label>
          <fieldset>
            <legend>Аватар</legend>
            {portraits.map(([id, title]) => (
              <label key={id} title={title}>
                <input
                  type="radio"
                  name="avatar"
                  value={id}
                  defaultChecked={portrait === id}
                  aria-label={title}
                />
                {id === 'bridge-fox' ? (
                  <Mascot motion={false} className={styles.option} />
                ) : (
                  <img loading="lazy" decoding="async" src={`/${id}.svg`} alt="" />
                )}
              </label>
            ))}
          </fieldset>
          <Link className={styles.security} to="/change-password">
            Сменить пароль →
          </Link>
          {failed && <p role="alert">Не удалось сохранить профиль. Попробуй ещё раз.</p>}
          <button disabled={saving} className={styles.gold}>
            Сохранить
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            Отмена
          </button>
        </form>
      </dialog>
    </>
  )
}

function Activity({ days }: { days: ProfileView['days'] }) {
  const active = days.filter((day) => day.active).length
  return (
    <section className={styles.panel}>
      <h2>
        Дни занятий <span>{active} / 7</span>
      </h2>
      <ol className={styles.days}>
        {days.map(({ date, active }, index) => (
          <li
            key={date.getTime()}
            data-active={active}
            aria-current={index === 6 ? 'date' : undefined}
            aria-label={
              date.toLocaleDateString('ru') + (active ? ', было занятие' : ', без занятий')
            }
          >
            {date.toLocaleDateString('ru', { weekday: 'short' })}
            <b>{date.getDate()}</b>
          </li>
        ))}
      </ol>
      <p>
        {days[6].active
          ? 'Сегодняшнее занятие отмечено ✦'
          : 'Запусти код или отметь главу изученной, чтобы зажечь звезду дня.'}
      </p>
    </section>
  )
}

function refreshAt(data: ProfileView) {
  return data.dashboard.refreshAt
}
export default function ProfilePage() {
  return (
    <Resource load={useClient().profile} refreshAt={refreshAt}>
      {(data) => <Profile data={data} />}
    </Resource>
  )
}
function Profile({ data }: { data: ProfileView }) {
  const session = useSession()
  const compact = useMediaQuery('(max-width:700px), (max-height:500px)')
  const [selected, select] = useState('course')
  const section = selected === 'days' && !compact ? 'course' : selected
  const sections = [
    { id: 'course', label: compact ? 'Курс' : 'Обзор' },
    ...(compact ? [{ id: 'days', label: 'Дни' }] : []),
    { id: 'reviews', label: compact ? 'Повторы' : 'Повторение' },
    { id: 'awards', label: compact ? 'Награды' : 'Достижения' },
  ]
  const { setDemo } = useClient()
  const { dashboard, course: pythonCourse, lastDraft: last } = data
  const {
    completed,
    currentLevel: level,
    rank,
    crystals,
    plan,
    missions,
    awards,
    total: levelCount,
    finished,
  } = dashboard
  const hasDraft = last !== null
  const earned = awards.filter((a) => a.earned)
  const next = awards.find((a) => !a.earned)
  const region = regions[levels[level - 1].region]
  const motion = motionEnabled()

  return (
    <main className={styles.page} data-motion={motion}>
      <div className={styles.layout}>
        <nav>
          <Link to="/map">← На карту</Link>
          <Link to="/courses">Все курсы</Link>
          <Link to="/atlas">
            <Icon name="atlas" />
            <span>Атлас знаний</span>
          </Link>
          <Link to="/grimoire">
            <Icon name="book" />
            <span>Гримуар</span>
          </Link>
          <Link to="/settings" state={{ from: 'profile' }}>
            <Icon name="settings" />
            <span>Настройки</span>
          </Link>
        </nav>
        <header data-tour="identity" className={styles.hero}>
          <div className={styles.sky} aria-hidden="true">
            <img src="/island-20.svg" alt="" />
          </div>
          <Identity initial={data.identity} rank={rank} />
        </header>
        <div className={styles.sections} role="group" aria-label="Разделы профиля">
          {sections.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={section === id}
              onClick={() => select(id)}
            >
              {label}
              {id === 'reviews' && plan.ready.length > 0 ? ' · ' + plan.ready.length : ''}
            </button>
          ))}
        </div>
        {(section === 'course' || section === 'days') && (
          <div className={styles.columns}>
            {section === 'course' && (
              <section className={styles.panel}>
                <h2>
                  {session.mode === 'demo' ? 'Демо · Python' : 'Мой курс'}{' '}
                  <span className={styles.crystals}>♦ {crystals} кристаллов</span>
                </h2>
                <div className={styles.course}>
                  <img src={`/technologies/${pythonCourse.id}.svg`} alt="" />
                  <div>
                    <h3>{pythonCourse.name}</h3>
                    <p>{pythonCourse.description}</p>
                  </div>
                </div>
                <p className={styles.counter}>
                  Пройдено уровней{' '}
                  <b>
                    {completed} / {levelCount}
                  </b>
                </p>
                <progress value={completed} max={levelCount} aria-label="Прогресс Python" />
                <p>{finished ? 'Все доступные уровни пройдены' : region.title}</p>
                <strong>
                  {level}. {missions[level].title}
                </strong>
                <Link
                  data-tour="resume"
                  className={styles.gold}
                  to={hasDraft && last === level ? '/task/' + level : missions[level].path}
                >
                  {hasDraft && last === level
                    ? 'Продолжить черновик'
                    : finished
                      ? 'Повторить уровень'
                      : 'Продолжить обучение'}{' '}
                  →
                </Link>
                {hasDraft && last !== level && (
                  <Link className={styles.previous} to={'/task/' + last}>
                    Черновик · Уровень {last} →
                  </Link>
                )}
              </section>
            )}
            {(!compact || section === 'days') && <Activity days={data.days} />}{' '}
          </div>
        )}
        {section === 'reviews' && <ReviewPlan plan={plan} missions={missions} />}
        {section === 'awards' && (
          <section className={styles.panel}>
            <h2>
              Достижения{' '}
              <span>
                {earned.length} / {awards.length}
              </span>
            </h2>
            {tutorials.hasSpark() && <p>✨ Искра магии · Первая программа на Python</p>}
            <ul className={styles.awards}>
              {awards.map(({ id, icon, title, goal, count, target, earned }) => (
                <li key={id} data-active={earned}>
                  <div>
                    <Icon name={icon} />
                  </div>
                  {title}
                  <small>{earned ? '✓ Получено' : count + ' / ' + target}</small>
                  <span className={styles.goal}>{goal}</span>
                </li>
              ))}
            </ul>
            {next && (
              <p>
                Цель для награды «{next.title}» — {next.goal.toLowerCase()}.
              </p>
            )}
          </section>
        )}
        <footer>
          {session.label} ·{' '}
          {session.mode === 'account'
            ? 'Данные доступны в этой сессии'
            : 'Данные хранятся в этом браузере'}{' '}
          {session.mode === 'demo' && (
            <Link to="/courses" onClick={() => setDemo(false)}>
              К своему курсу →{' '}
            </Link>
          )}
          <Link to="/login">Войти в аккаунт →</Link>
        </footer>
      </div>
    </main>
  )
}
