import { tutorials } from '../../services/onboarding'
import { useNavigate } from 'react-router-dom'
import { earnedCrystals } from '../../domain/course/missions'
import { useEffect, useRef, useState } from 'react'
import styles from './MapPage.module.css'

import { Icon } from '../../shared/ui/Icon'
import { awards } from '../../domain/course/awards'
import { sections, type Section } from './mapData'
interface ToolsProps {
  section: Section
  completed: number
  total: number
  motion: boolean
  onMotion: (enabled: boolean) => void
  close: () => void
}
export function MapTools({ section, completed, total, motion, onMotion, close }: ToolsProps) {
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
            <p>
              Пройдено {completed} из {total} уровней
            </p>
            <p>♦ Кристаллы за задания — {earnedCrystals(completed)}</p>
            <progress value={completed} max={total} />
            <p>
              Открыто достижений: {awards.filter(([, , limit]) => completed >= limit).length}{' '}
              из {awards.length}
            </p>
            <p>Прогресс хранится в этом браузере. Первые три уровня пройдены в демоверсии.</p>
          </>
        )}
        {section === 'trophy' &&
          awards.map(([icon, title, limit]) => (
            <div key={title} className={styles.row}>
              <Icon name={icon} />
              <strong>{title}</strong>
              <span>
                {completed >= limit ? 'Получено' : 'Пройдено ' + completed + ' из ' + limit}
              </span>
            </div>
          ))}
        {section === 'trophy' && tutorials.hasSpark() && (
          <p>✨ Искра магии · Первая программа на Python</p>
        )}
        {section === 'settings' && (
          <>
            <label className={styles.row}>
              <input
                type="checkbox"
                checked={motion}
                onChange={(event) => onMotion(event.target.checked)}
              />
              Анимация карты с учётом настроек системы
            </label>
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
      </div>
    </dialog>
  )
}
