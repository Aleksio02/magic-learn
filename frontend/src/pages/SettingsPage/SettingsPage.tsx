import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useClient, useSession } from '../../bindings/learning'
import { usePreferences } from '../../bindings/preferences'
import { defaults, preferences } from '../../services/preferences'
import { tutorials } from '../../services/onboarding'
import { NightSky, Portal } from '../../shared/ui/NightSky'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import sky from '../../shared/ui/RouteStatus.module.css'
import { Glyph, Row, Sound, Toggle } from './Controls'
import { categories, type Category } from './categories'
import styles from './SettingsPage.module.css'

function Screen() {
  const { scale } = usePreferences()
  return (
    <>
      <Row title="Размер текста">
        <div className={styles.sizes}>
          {([100, 110, 120] as const).map((value) => (
            <button
              key={value}
              aria-pressed={scale === value}
              onClick={() => preferences.update({ scale: value })}
            >
              {value}%
            </button>
          ))}
        </div>
      </Row>
      <Toggle
        setting="motion"
        title="Анимации"
        detail="Учитывают ограничение движения в системе."
      />
      <Toggle
        setting="economy"
        title="Режим производительности"
        detail="Без частиц погоды и движения фона на карте."
      />
      <Toggle
        setting="contrast"
        title="Высокая контрастность"
        detail="Усиливает контраст текста и элементов управления."
      />
      <Toggle
        setting="focus"
        title="Яркий фокус"
        detail="Выделяет элементы при навигации с клавиатуры."
      />
    </>
  )
}
function Guide() {
  const [hints, setHints] = useState(tutorials.hintsEnabled)
  const session = useSession()
  const navigate = useNavigate()
  return (
    <>
      <Toggle
        setting="follow"
        title="Взгляд Люми"
        detail="Лисёнок следит за курсором в спокойной позе."
      />
      <Toggle
        setting="greetings"
        title="Приветствия"
        detail="Нажми на Люми, чтобы он помахал лапкой."
      />
      {session.mode === 'demo' ? (
        <p className={styles.note}>
          Выйди из деморежима в разделе «Аккаунт», чтобы пройти знакомство с приложением.
        </p>
      ) : (
        <>
          <Row title="Подсказки Люми" detail="При первом посещении новых разделов.">
            <button
              className={styles.toggle}
              role="switch"
              aria-label="Подсказки Люми"
              aria-checked={hints}
              onClick={() => {
                tutorials.setHints(!hints)
                setHints(!hints)
              }}
            >
              <i />
            </button>
          </Row>
          <button
            className={styles.gold}
            onClick={() => {
              tutorials.restart()
              navigate('/courses')
            }}
          >
            ✦ Пройти знакомство заново
          </button>
          <p className={styles.note}>Начнём с выбора курса. Прогресс по уровням сохранится.</p>
        </>
      )}
    </>
  )
}
function Account() {
  const session = useSession()
  const client = useClient()
  const navigate = useNavigate()
  return (
    <>
      <Row title={session.identity.name} detail={session.label}>
        <Link to="/profile">Профиль →</Link>
      </Row>
      {session.mode === 'demo' ? (
        <button
          className={styles.gold}
          onClick={() => {
            client.setDemo(false)
            navigate('/courses', { replace: true })
          }}
        >
          Выйти из демо
        </button>
      ) : (
        <>
          {session.mode === 'account' ? (
            <>
              <Link to="/change-password" className={styles.action}>
                Сменить пароль <span>→</span>
              </Link>
              <button
                className={styles.action}
                onClick={() => {
                  client.leaveAccount()
                  navigate('/login', { replace: true })
                }}
              >
                Выйти из аккаунта <span>→</span>
              </button>
            </>
          ) : (
            <>
              <p className={styles.note}>
                Гостевые решения хранятся в этом браузере. При входе откроется отдельный
                профиль.
              </p>
              <Link className={styles.gold} to="/login">
                Войти в аккаунт
              </Link>
              <Link className={styles.action} to="/register">
                Создать аккаунт <span>→</span>
              </Link>
              <Link className={styles.action} to="/forgot-password">
                Восстановить пароль <span>→</span>
              </Link>
            </>
          )}
          <Link className={styles.action} to="/verify-email">
            Подтвердить почту <span>→</span>
          </Link>
        </>
      )}
    </>
  )
}
function Options({ category }: { category: Category }) {
  switch (category) {
    case 'sound':
      return <Sound />
    case 'screen':
      return <Screen />
    case 'lumi':
      return <Guide />
    case 'account':
      return <Account />
    case 'alerts':
      return (
        <>
          <Toggle
            setting="achievements"
            title="Достижения"
            detail="Показывать медали за освоенные навыки."
          />
          <Toggle
            setting="rewards"
            title="Награды"
            detail="Показывать начисленные кристаллы."
          />
          <Toggle
            setting="confirmations"
            title="Подтверждения"
            detail="Сообщать о сохранении профиля и отметок в гримуаре."
          />
          <p className={styles.note}>
            Награды начисляются и без уведомлений. Сообщения об ошибках останутся включёнными.
          </p>
        </>
      )
  }
}
export default function SettingsPage() {
  const { motion } = usePreferences()
  const { state } = useLocation()
  const [params, setParams] = useSearchParams()
  const active = params.get('tab')
  const category = active && Object.hasOwn(categories, active) ? (active as Category) : 'sound'
  const dialog = useRef<HTMLDialogElement>(null)
  const [revision, setRevision] = useState(0)
  const profile = state?.from === 'profile'
  return (
    <main className={sky.page}>
      <NightSky />
      <div className={sky.scroll}>
        <div className={styles.wrap}>
          <header className={styles.header}>
            <Link to={profile ? '/profile' : '/map'}>
              ← {profile ? 'В профиль' : 'На карту'}
            </Link>
            <h1>Настройки</h1>
            <span role="status">
              {preferences.temporary()
                ? 'Только в этой вкладке'
                : '✓ Сохраняется автоматически'}
            </span>
          </header>
          <div className={styles.layout}>
            <aside className={styles.side}>
              <div className={styles.stage}>
                <Portal />
                <Mascot
                  interactive
                  motion={motion}
                  state={
                    category === 'alerts'
                      ? 'happy'
                      : category === 'account'
                        ? 'reading'
                        : 'idle'
                  }
                  className={sky.fox}
                />
              </div>
              <nav aria-label="Разделы настроек">
                {(Object.keys(categories) as Category[]).map((name) => (
                  <button
                    key={name}
                    aria-label={categories[name].name}
                    title={categories[name].name}
                    aria-current={category === name ? 'page' : undefined}
                    onClick={() => setParams({ tab: name }, { replace: true, state })}
                  >
                    <Glyph name={name} />
                    {categories[name].name}
                  </button>
                ))}
              </nav>
            </aside>
            <section className={styles.panel} aria-labelledby="section-title">
              <div key={category + revision} className={styles.interior}>
                <h2 id="section-title">
                  <Glyph name={category} />
                  {categories[category].name}
                </h2>
                <Options category={category} />
              </div>
              <button className={styles.reset} onClick={() => dialog.current?.showModal()}>
                ↺ Сбросить настройки
              </button>
            </section>
          </div>
        </div>
      </div>
      <dialog className={styles.dialog} ref={dialog} aria-labelledby="reset-heading">
        <h2 id="reset-heading">Сбросить настройки?</h2>
        <p>
          Вернутся исходные настройки звука, интерфейса, уведомлений и Люми. Прогресс и
          черновики сохранятся.
        </p>
        <button onClick={() => dialog.current?.close()}>Отмена</button>
        <button
          className={styles.gold}
          onClick={() => {
            preferences.update(defaults)
            tutorials.setHints(true)
            setRevision((r) => r + 1)
            dialog.current?.close()
          }}
        >
          Сбросить
        </button>
      </dialog>
    </main>
  )
}
