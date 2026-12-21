import { memo } from 'react'
import { CitadelIsland } from './CitadelIsland'
import type { Citadel } from '../../domain/course/regions'
import styles from './LevelNode.module.css'

interface LevelNodeProps {
  nearby: boolean
  region: number
  level: number
  status: 'completed' | 'current' | 'locked'
  image: number | Citadel
  onEnter: (level: number) => void
}

export function IslandArt({ region, image }: Pick<LevelNodeProps, 'region' | 'image'>) {
  if (typeof image === 'string') return <CitadelIsland variant={image} />
  return (
    <img
      src={`/island-${image}.svg`}
      alt=""
      draggable="false"
      decoding="async"
      style={{ filter: `url(#island-light-${region})` }}
    />
  )
}

export const LevelNode = memo(function LevelNode({
  nearby,
  region,
  level,
  status,
  image,
  onEnter,
}: LevelNodeProps) {
  const labels = { current: 'текущий', completed: 'пройден', locked: 'закрыт' }
  return (
    <div
      data-nearby={nearby}
      data-region={region}
      data-landmark={typeof image === 'string' ? image : undefined}
      className={`${styles.wrapper} ${styles[status]}`}
      style={{ animationDelay: `-${level % 6}s` }}
    >
      <button
        type="button"
        data-effect={status === 'locked' ? 'locked' : 'island'}
        data-tone={level - 1}
        className={styles.target}
        aria-haspopup="dialog"
        aria-current={status === 'current' ? 'step' : undefined}
        aria-label={`Уровень ${level}, ${labels[status]}`}
        onClick={() => onEnter(level)}
      >
        <span className={styles.floating}>
          <span className={styles.island} aria-hidden="true">
            {nearby && <IslandArt image={image} region={region} />}
            {status === 'completed' && <span className={styles.bloom}>✦</span>}
          </span>
          <span className={styles.medallion}>
            {level}
            <span className={styles.badge} aria-hidden="true">
              {status === 'locked' ? (
                <svg viewBox="0 0 20 20" width="17">
                  <path
                    d="M6 9V6a4 4 0 1 1 8 0v3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <rect x="3" y="8" width="14" height="10" rx="3" fill="currentColor" />
                </svg>
              ) : status === 'completed' ? (
                '✓'
              ) : (
                '✦'
              )}
            </span>
          </span>
        </span>
      </button>
    </div>
  )
})
