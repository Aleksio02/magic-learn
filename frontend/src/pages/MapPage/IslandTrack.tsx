import { memo, useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Dashboard } from '../../services/contracts/learning'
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
  missions: Dashboard['missions']
  currentLevel: number
  reward: number
  destination: number | null
  onSelect: (level: number) => void
}
export const IslandTrack = memo(function IslandTrack({
  missions,
  currentLevel,
  reward,
  destination,
  onSelect,
}: TrackProps) {
  const track = useRef<HTMLDivElement>(null)
  // Mount artwork ahead of the viewport, keeping every level button in the tab order.
  const [nearby, setNearby] = useState(
    () =>
      new Set(
        levels
          .filter(
            (l) =>
              l.region === levels[currentLevel - 1].region || !window.IntersectionObserver,
          )
          .map((l) => l.id),
      ),
  )
  useEffect(() => {
    const rail = track.current
    if (!rail || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(
      (entries) => {
        setNearby((previous) => {
          const next = new Set(previous)
          let changed = false
          for (const entry of entries) {
            const id = Number((entry.target as HTMLElement).dataset.level)
            if (next.has(id) === entry.isIntersecting) continue
            changed = true
            if (entry.isIntersecting) next.add(id)
            else next.delete(id)
          }
          return changed ? next : previous
        })
      },
      { root: rail.parentElement, rootMargin: '0px 55%' },
    )
    rail.querySelectorAll('[data-level]').forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={track}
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
          data-current={level.id === currentLevel}
          data-reward={reward === level.id && !!missions[level.id + 1]?.published}
          data-unlocked={reward === level.id - 1 && reward > 0 && missions[level.id].published}
          data-chosen={destination === level.id}
          className={styles.node}
          style={
            {
              left: (level.x / regions.length) * 100 + '%',
              top: 'calc(' + level.y + ' * var(--map-unit))',
              '--spacing': 'calc(var(--region-width) / ' + level.count + ')',
              '--rise':
                'calc(' + ((levels[level.id]?.y ?? level.y) - level.y) + ' * var(--map-unit))',
            } as CSSProperties
          }
        >
          <LevelNode
            nearby={nearby.has(level.id)}
            onEnter={onSelect}
            level={level.id}
            region={level.region}
            image={level.image}
            status={missions[level.id].status}
          />
        </div>
      ))}
    </div>
  )
})
