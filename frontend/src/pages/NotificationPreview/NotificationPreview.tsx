import { Link } from 'react-router-dom'
import { useNotify, localEventId } from '../../bindings/notifications'
import type { LearningEvent } from '../../services/contracts/notifications'
import { motionEnabled } from '../../services/preferences'
import { NightSky, Portal } from '../../shared/ui/NightSky'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import scene from '../../shared/ui/RouteStatus.module.css'
import styles from './Preview.module.css'

const examples: Record<string, LearningEvent> = {
  Достижение: {
    kind: 'achievement',
    id: 'star',
    title: 'Первый шаг',
    icon: 'star',
    detail: 'Пройти первый уровень',
  },
  Награда: {
    kind: 'reward',
    id: 'reward',
    title: 'Награда за уровень 1',
    crystals: 30,
    detail: 'Первое прохождение',
  },
  Сохранение: {
    kind: 'success',
    id: 'save',
    title: 'Глава изучена',
    detail: 'Списки и циклы',
  },
  Ошибка: {
    kind: 'error',
    id: 'error',
    title: 'Отметка не сохранена',
    detail: 'Попробуй ещё раз.',
  },
}
export default function NotificationPreview() {
  const notify = useNotify()
  const motion = motionEnabled()
  function show(event: LearningEvent) {
    notify({ ...event, id: localEventId() })
  }
  return (
    <main className={scene.page} data-motion={motion}>
      <NightSky />
      <div className={scene.scroll}>
        <div className={scene.content}>
          <div className={scene.stage}>
            <Portal />
            <Mascot className={scene.fox} motion={motion} interactive />
          </div>
          <div className={scene.copy}>
            <div className={scene.label}>Предпросмотр</div>
            <h1>Уведомления</h1>
            <p>Попробуй разные события. Прогресс останется прежним.</p>
            <div className={styles.buttons}>
              {Object.entries(examples).map(([name, event]) => (
                <button key={name} onClick={() => show(event)}>
                  {name}
                </button>
              ))}
            </div>
            <button
              className={scene.primary}
              onClick={() => {
                show(examples.Достижение)
                show(examples.Награда)
              }}
            >
              Показать серию
            </button>
            <Link to="/map" className={scene.link}>
              На карту
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
