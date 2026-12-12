import { tutorials } from '../../services/onboarding'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import { pythonCourse } from '../../domain/course/catalog'
import { motionEnabled } from '../../services/preferences'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { recentWeek } from '../../services/activity'
import { availableLevels, currentLevelFor } from '../../domain/course/access'
import { portraits, readProfile, saveProfile } from '../../services/profile'
import { readProgress } from '../../services/progress'
import { awards } from '../../domain/course/awards'
import { Icon } from '../../shared/ui/Icon'
import { earnedCrystals, missionFor } from '../../domain/course/missions'
import { levelCount, levels, regions } from '../../domain/course/regions'
import styles from './ProfilePage.module.css'

function Identity({ rank }: { rank: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [{ name, portrait }, setProfile] = useState(readProfile)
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
          onSubmit={(event) => {
            event.preventDefault()
            const fields = new FormData(event.currentTarget)
            const nextName = String(fields.get('name')).trim()
            const avatar = String(fields.get('avatar'))
            setProfile(saveProfile(nextName, avatar))
            dialog.current?.close()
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
                  <img src={`/${id}.svg`} alt="" />
                )}
              </label>
            ))}
          </fieldset>
          <button className={styles.gold}>Сохранить</button>
          <button type="button" onClick={() => dialog.current?.close()}>
            Отмена
          </button>
        </form>
      </dialog>
    </>
  )
}

function Activity() {
  const days = recentWeek()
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

export default function ProfilePage() {
  const completed = readProgress()
  const earned = awards.filter(([, , limit]) => completed >= limit)
  const next = awards[earned.length]
  const level = currentLevelFor(completed)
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
            Атлас знаний
          </Link>
          <Link to="/grimoire">
            <Icon name="book" /> Гримуар
          </Link>
        </nav>
        <header data-tour="identity" className={styles.hero}>
          <div className={styles.sky} aria-hidden="true">
            <img src="/island-20.svg" alt="" />
          </div>
          <Identity rank={earned.at(-1)?.[1] ?? 'Новичок'} />
        </header>
        <div className={styles.columns}>
          <section className={styles.panel}>
            <h2>
              Мой курс{' '}
              <span className={styles.crystals}>♦ {earnedCrystals(completed)} кристаллов</span>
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
            <p>
              {completed === availableLevels ? 'Все доступные уровни пройдены' : region.title}
            </p>
            <strong>
              {level}. {missionFor(level).title}
            </strong>
            <Link data-tour="resume" className={styles.gold} to={`/task/${level}`}>
              {completed === availableLevels ? 'Повторить уровень' : 'Продолжить обучение'} →
            </Link>
          </section>
          <Activity />
        </div>
        <section className={styles.panel}>
          <h2>
            Достижения{' '}
            <span>
              {earned.length} / {awards.length}
            </span>
          </h2>
          {tutorials.hasSpark() && <p>✨ Искра магии · Первая программа на Python</p>}
          <ul className={styles.awards}>
            {awards.map(([icon, title, limit]) => (
              <li key={title} data-active={completed >= limit}>
                <div>
                  <Icon name={icon} />
                </div>
                {title}
                <small>{completed >= limit ? '✓ Получено' : `${completed} / ${limit}`}</small>
              </li>
            ))}
          </ul>
          {next && (
            <p>
              Следующая награда «{next[1]}» откроется после уровня {next[2]}.
            </p>
          )}
        </section>
        <footer>
          Гостевой профиль · Данные хранятся в этом браузере{' '}
          <Link to="/login">Войти в аккаунт →</Link>
        </footer>
      </div>
    </main>
  )
}
