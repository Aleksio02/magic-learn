import type { Mission } from '../../services/contracts/learning'
import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { IslandArt } from '../../widgets/LevelNode/LevelNode'
import { levels, regions } from '../../domain/course/regions'
import styles from './MissionCard.module.css'

interface Props {
  level: number
  mission: Mission
  close: () => void
  start: () => void
}

export function MissionCard({ level, mission, close, start }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const { image, region } = levels[level - 1]
  const { title, description, difficulty, crystals } = mission
  const done = mission.status === 'completed'
  const playable = mission.playable

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      className={styles.card}
      ref={ref}
      aria-labelledby="mission-title"
      style={{ '--magic': regions[region].color } as CSSProperties}
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <article>
        <button type="button" className={styles.close} aria-label="Закрыть" onClick={close}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M5 5L15 15M15 5L5 15"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <div className={styles.scene} aria-hidden="true">
          <IslandArt image={image} region={region} />
        </div>
        <small>
          {regions[region].title} ✦ Уровень {level}
        </small>
        <h2 id="mission-title">{title}</h2>
        <p>{description}</p>
        <dl>
          <div>
            <dt>Сложность</dt>
            <dd>{['Низкая', 'Средняя', 'Высокая'][difficulty - 1]}</dd>
          </div>
          <div>
            <dt>{done ? 'Получено' : 'Награда'}</dt>
            <dd>♦ {crystals} кристаллов</dd>
          </div>
        </dl>
        {playable ? (
          <button className={styles.start} data-effect="portal" onClick={start}>
            {done ? 'Решить по памяти' : 'Начать задание'} →
          </button>
        ) : (
          <p className={styles.lock}>{mission.lockedReason}</p>
        )}
        {done && (
          <Link className={styles.draft} to={'/task/' + level}>
            Открыть свой код
          </Link>
        )}
      </article>
    </dialog>
  )
}
