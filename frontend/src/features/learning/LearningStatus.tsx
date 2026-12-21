import { useContext } from 'react'
import { StatusRef } from '../../bindings/status'
import { Link } from 'react-router-dom'
import { motionEnabled } from '../../services/preferences'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import { NightSky, Portal } from '../../shared/ui/NightSky'
import styles from '../../shared/ui/RouteStatus.module.css'

const scenes = {
  loading: {
    pose: 'idle',
    label: 'Magic Learn',
    title: 'Открываем портал…',
    text: 'Люми собирает звёздную пыль',
  },
  offline: {
    pose: 'thinking',
    label: 'Нет соединения',
    title: 'Связь потеряна',
    text: 'Проверь подключение к интернету и попробуй снова.',
  },
  error: {
    pose: 'surprised',
    label: 'Ошибка загрузки',
    title: 'Портал не открылся',
    text: 'Не удалось загрузить данные. Попробуй ещё раз через несколько секунд.',
  },
  crash: {
    pose: 'surprised',
    label: 'Ошибка страницы',
    title: 'Заклинание прервалось',
    text: 'Не удалось открыть страницу. Попробуй обновить её или вернись на карту.',
  },
  missing: {
    pose: 'thinking',
    label: 'Ошибка 404',
    title: 'Мы сбились с пути',
    text: 'Такой страницы нет. Проверь адрес или выбери остров на карте.',
  },
  locked: {
    pose: 'reading',
    label: 'Уровень закрыт',
    title: 'Остров пока недоступен',
    text: 'Выбери этот остров на карте, чтобы узнать, как открыть уровень.',
  },
} as const

interface Props {
  kind: keyof typeof scenes
  retry?: () => void
  resume?: () => void
}
export function LearningStatus({ kind, retry, resume }: Props) {
  const ref = useContext(StatusRef)
  const scene = scenes[kind]
  const motion = motionEnabled()
  const loading = kind === 'loading'
  const Container = resume ? 'section' : 'main'
  return (
    <Container
      ref={resume ? null : ref}
      className={styles.page}
      data-scene={kind}
      data-motion={motion}
    >
      <NightSky />
      <div className={styles.scroll}>
        <div className={styles.content}>
          <div className={styles.stage}>
            <Portal />
            <Mascot
              className={styles.fox}
              motion={motion}
              state={scene.pose}
              interactive={!loading}
            />
          </div>
          <div className={styles.copy}>
            <div role={loading ? 'status' : retry ? 'alert' : undefined}>
              <div className={styles.label}>{scene.label}</div>
              <h1>{scene.title}</h1>
              <p>
                {resume
                  ? 'Можно продолжить работу на открытой странице. Для загрузки новых данных понадобится интернет.'
                  : scene.text}
              </p>
            </div>
            {loading ? (
              <div className={styles.meter} aria-hidden="true">
                <i />
              </div>
            ) : (
              <div className={styles.actions}>
                {resume && (
                  <button className={styles.primary} onClick={resume}>
                    Продолжить без сети
                  </button>
                )}
                {retry && (
                  <button className={styles.primary} onClick={retry}>
                    {kind === 'crash' ? 'Обновить страницу' : 'Попробовать ещё раз'}
                  </button>
                )}
                {!resume && (
                  <Link to="/map" className={retry ? styles.link : styles.primary}>
                    На карту
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Container>
  )
}
