import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { constellations, type Skill } from '../../domain/atlas/skills'
import { statuses, type Summary } from '../../domain/atlas/stats'
import styles from './Atlas.module.css'

// Groups run clockwise, leaving room below each star for its label.
const positions = [
  [88, 128],
  [226, 90],
  [185, 204],
  [378, 97],
  [535, 144],
  [402, 206],
  [714, 87],
  [850, 159],
  [671, 206],
  [817, 355],
  [855, 468],
  [678, 421],
  [523, 352],
  [375, 406],
  [492, 482],
  [222, 352],
  [96, 410],
  [205, 479],
]
const captions = [
  [154, 25],
  [467, 37],
  [772, 19],
  [782, 290],
  [459, 286],
  [154, 287],
]
const colors = ['#8c83ad', '#c9bbff', '#81d7ff', '#c48aff', '#ffce74', '#fff3ad', '#ffa477']
interface Props {
  skills: Skill[]
  selected: string
  stats: Summary[]
  matches: string[]
  pick: (id: string) => void
  list: boolean
}
export function Sky({ skills, selected, stats, matches, pick, list }: Props) {
  const [zoom, setZoom] = useState(1)
  const viewport = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  function move(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return
    event.currentTarget.scrollTo(
      drag.current.x - event.clientX,
      drag.current.y - event.clientY,
    )
  }
  function scale(next: number) {
    const el = viewport.current
    if (!el) return
    const x = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth
    const y = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight
    setZoom(next)
    requestAnimationFrame(() =>
      el.scrollTo(
        x * el.scrollWidth - el.clientWidth / 2,
        y * el.scrollHeight - el.clientHeight / 2,
      ),
    )
  }
  const focus = skills.findIndex((s) => s.id === selected)
  const labels = skills.map((skill, i) => {
    const [x, y] = positions[i]
    const { status, score } = stats[i]
    const match = matches.includes(skill.id)
    if (!match && list) return null
    return (
      <button
        key={skill.id}
        type="button"
        aria-pressed={selected === skill.id}
        className={styles.node}
        aria-label={skill.title}
        data-dim={!match}
        disabled={!match}
        title={skill.title + ' · ' + statuses[status]}
        data-locked={status === 0}
        style={
          {
            left: x / 9.6 + '%',
            top: y / 5.6 + '%',
            '--tone': colors[status],
          } as CSSProperties
        }
        onClick={() => pick(skill.id)}
      >
        <span className={styles.gem}>
          <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true">
            <path
              fill="currentColor"
              opacity=".53"
              d="M9 9 24 18 39 9 30 24 39 39 24 30 9 39 18 24Z"
            />
            <path
              fill="currentColor"
              d="M24 0Q27 20 48 24Q27 28 24 48Q21 28 0 24Q21 20 24 0"
            />
            <path fill="#fffbea" d="M24 13 29 24 24 35 19 24Z" />
          </svg>
        </span>
        <b>{skill.title}</b>
        {list && (
          <small>
            {statuses[status]} · {score}%
          </small>
        )}
      </button>
    )
  })
  if (list) return <div className={styles.list}>{labels}</div>
  return (
    <div className={styles.sky}>
      <div
        className={styles.viewport}
        ref={viewport}
        onPointerDown={(event) => {
          if (event.pointerType !== 'mouse' || (event.target as Element).closest('button'))
            return
          const el = event.currentTarget
          drag.current = { x: el.scrollLeft + event.clientX, y: el.scrollTop + event.clientY }
          el.setPointerCapture(event.pointerId)
        }}
        onPointerMove={move}
        onLostPointerCapture={() => (drag.current = null)}
      >
        <div
          className={styles.board}
          style={{
            width: zoom * 100 + '%',
            height: zoom * 100 + '%',
            minWidth: zoom * 770,
            minHeight: zoom * 480,
          }}
        >
          <svg
            className={styles.lines}
            viewBox="0 0 960 560"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {captions.map(([x, y], i) => (
              <g
                key={i}
                transform={`translate(${x} ${y + 126}) rotate(${i % 2 === 0 ? -25 : 21})`}
              >
                <ellipse
                  rx="144"
                  ry="80"
                  fill="none"
                  stroke="#dac6ff"
                  strokeOpacity=".12"
                  strokeDasharray="2 5"
                />
                <ellipse rx="146" ry="70" fill="none" stroke="#dac6ff" strokeOpacity=".08" />
              </g>
            ))}
            {skills.map((skill, index) =>
              skill.requires.map((req) => {
                const parent = skills.findIndex((item) => item.id === req)
                const [x, y] = positions[parent],
                  [a, b] = positions[index]
                const highlighted = focus === index || focus === parent
                const direct = Math.floor(index / 3) === Math.floor(parent / 3)
                return (
                  <line
                    key={skill.id + req}
                    x1={x}
                    y1={y}
                    x2={a}
                    y2={b}
                    stroke={highlighted ? '#ffd18a' : direct ? '#b9a7ff' : '#aca0ed'}
                    strokeWidth={highlighted ? 2 : 1.6}
                    strokeDasharray={direct ? 'none' : '5 6'}
                    opacity={highlighted ? 0.94 : direct ? 0.72 : 0.22}
                    className={highlighted ? styles.activeLine : undefined}
                  />
                )
              }),
            )}
          </svg>
          {captions.map(([x, y], i) => (
            <div
              className={styles.caption}
              key={i}
              style={{ left: x / 9.6 + '%', top: y / 5.6 + '%' }}
            >
              {constellations[i]}
            </div>
          ))}
          {labels}
        </div>
      </div>
      <div className={styles.zoom}>
        <button aria-label="Уменьшить" disabled={zoom <= 1} onClick={() => scale(zoom - 0.25)}>
          −
        </button>
        <button aria-label="Сбросить масштаб" onClick={() => scale(1)}>
          {zoom * 100}%
        </button>
        <button aria-label="Увеличить" disabled={zoom >= 2} onClick={() => scale(zoom + 0.25)}>
          +
        </button>
      </div>
    </div>
  )
}
