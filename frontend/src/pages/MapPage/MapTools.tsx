import { useSession, useClient } from '../../bindings/learning'
import { tutorials } from '../../services/onboarding'
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { AudioSettings } from './AudioSettings'
import styles from './MapPage.module.css'

import { Icon } from '../../shared/ui/Icon'
import { ReviewPlan } from '../../features/tracking/ReviewPlan'
import type { Dashboard as Learning } from '../../services/contracts/learning'
import { sections, type Section } from './mapData'
interface ToolsProps {
  learning: Learning
  section: Section
  motion: boolean
  onMusicVolume: (value: number) => void
  onMotion: (enabled: boolean) => void
  close: () => void
}
export function MapTools({
  learning: {
    completed,
    total,
    awards,
    plan,
    crystals,
    published: availableLevels,
    missions,
    finished,
  },
  section,
  motion,
  onMusicVolume,
  onMotion,
  close,
}: ToolsProps) {
  const session = useSession()
  const { setDemo } = useClient()
  const navigate = useNavigate()
  const [hints, setHints] = useState(tutorials.hintsEnabled)
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="map-title"
      className={styles.dialog}
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className={styles.body}>
        <header>
          <h2 id="map-title">{sections[section]}</h2>
          <button onClick={close} aria-label="Закрыть">
            ×
          </button>
        </header>
        {section === 'chart' && (
          <>
            <ReviewPlan heading="h3" plan={plan} missions={missions} />
            <p>
              Пройдено {completed} из {total} уровней
            </p>
            <p>♦ Кристаллы за задания — {crystals}</p>
            <progress value={completed} max={total} />
            <p>
              Открыто достижений: {awards.filter((a) => a.earned).length} из {awards.length}
            </p>
            <p>
              {session.label} · доступно {availableLevels} из {total} уровней.
            </p>
            {finished && (
              <button className={styles.replay} onClick={() => navigate('/atlas')}>
                Выбрать навык для повторения →
              </button>
            )}
          </>
        )}
        {section === 'trophy' &&
          awards.map(({ id, icon, title, goal, count, target, earned }) => (
            <div key={id} className={styles.row}>
              <Icon name={icon} />
              <div>
                <strong>{title}</strong>
                <small className={styles.goal}>{goal}</small>
              </div>
              <span>{earned ? '✓' : count + ' / ' + target}</span>
            </div>
          ))}
        {section === 'trophy' && tutorials.hasSpark() && (
          <p>✨ Искра магии · Первая программа на Python</p>
        )}
        {session.mode === 'demo' && (
          <button
            className={styles.replay}
            onClick={() => {
              setDemo(false)
              navigate('/courses')
            }}
          >
            Выйти из демо
          </button>
        )}
        {section === 'settings' && (
          <>
            <button className={styles.replay} onClick={() => navigate('/settings')}>
              ✦ Все настройки →
            </button>
            <AudioSettings onMusicVolume={onMusicVolume} />
            <label className={styles.row}>
              <input
                type="checkbox"
                checked={motion}
                onChange={(event) => onMotion(event.target.checked)}
              />
              Анимации приложения с учётом настроек системы
            </label>
            {session.mode !== 'demo' && (
              <>
                <label className={styles.row}>
                  <input
                    type="checkbox"
                    checked={hints}
                    onChange={(e) => {
                      setHints(e.target.checked)
                      tutorials.setHints(e.target.checked)
                    }}
                  />
                  Подсказки Люми при первом посещении разделов
                </label>
                <button
                  className={styles.replay}
                  onClick={() => {
                    tutorials.restart()
                    close()
                    navigate('/courses')
                  }}
                >
                  ✦ Пройти знакомство заново
                </button>
              </>
            )}
          </>
        )}
      </div>
    </dialog>
  )
}
