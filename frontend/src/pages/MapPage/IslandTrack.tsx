import type { CSSProperties } from 'react'
import { availableLevels, levelStatus } from '../../domain/course/access'
import { levels, regions } from '../../domain/course/regions'
import { LevelNode } from '../../widgets/LevelNode/LevelNode'
import styles from './MapPage.module.css'
const path = levels.reduce((line, level, index) => {
  if (!index) return `M ${level.x} ${level.y}`
  const previous = levels[index - 1]
  const middle = (previous.x + level.x) / 2
  return `${line} C ${middle} ${previous.y}, ${middle} ${level.y}, ${level.x} ${level.y}`
}, '')

interface TrackProps {
  completed: number
  reward: number
  destination: number | null
  onSelect: (level: number) => void
}
export function IslandTrack({ completed, reward, destination, onSelect }: TrackProps) {
  return (
    <div
      className={styles.track}
      style={{ width: `calc(var(--region-width) * ${regions.length})` }}
    >
      <svg
        width="100%"
        viewBox={`0 0 ${regions.length} 270`}
        preserveAspectRatio="none"
        height="270"
        aria-hidden="true"
        className={styles.route}
      >
        <path
          d={path}
          fill="none"
          stroke="#ffca77"
          strokeWidth="2.7"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {levels.map((level) => (
        <div
          key={level.id}
          data-level={level.id}
          data-reward={reward === level.id && level.id < availableLevels}
          data-unlocked={reward === level.id - 1 && reward > 0 && level.id <= availableLevels}
          data-chosen={destination === level.id}
          className={styles.node}
          style={
            {
              left: (level.x / regions.length) * 100 + '%',
              top: level.y,
              '--spacing': 'calc(var(--region-width) / ' + level.count + ')',
              '--rise': (levels[level.id]?.y ?? level.y) - level.y + 'px',
            } as CSSProperties
          }
        >
          <LevelNode
            onEnter={onSelect}
            level={level.id}
            region={level.region}
            image={level.image}
            status={levelStatus(level.id, completed)}
          />
        </div>
      ))}
    </div>
  )
}
