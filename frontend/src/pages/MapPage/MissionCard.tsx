import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { IslandArt } from '../../widgets/LevelNode/LevelNode'
import { availableLevels, canPlay } from '../../domain/course/access'
import { levels, regions } from '../../domain/course/regions'
import { missionFor } from '../../domain/course/missions'
import styles from './MissionCard.module.css'

interface Props {
  level: number
  completed: number
  close: () => void
  start: () => void
}

export function MissionCard({ level, completed, close, start }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const { image, region } = levels[level - 1]
  const { title, description, difficulty, crystals } = missionFor(level)
  const done = level <= completed
  const playable = canPlay(level, completed)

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
        <button className={styles.close} aria-label="Закрыть" onClick={close}>
          ×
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
          <button className={styles.start} onClick={start}>
            {done ? 'Пройти ещё раз' : 'Начать задание'} →
          </button>
        ) : (
          <p className={styles.lock}>
            {level > availableLevels
              ? 'Задание в разработке'
              : 'Сначала пройди уровень ' + (level - 1)}
          </p>
        )}
      </article>
    </dialog>
  )
}
