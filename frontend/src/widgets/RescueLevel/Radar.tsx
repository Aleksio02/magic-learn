import { inRange, type Sector } from '../../domain/rescue/sectors'
import styles from './RescueLevel.module.css'

export function Radar({
  sector,
  choice,
  onSelect,
}: {
  sector: Sector
  choice: number | null
  onSelect: (index: number) => void
}) {
  const px = (x: number) => 58 + x * 30
  const py = (y: number) => 297 - y * 30
  const site = choice === null ? null : sector.sites[choice]
  return (
    <svg
      className={styles.radar}
      viewBox="0 0 640 340"
      role="group"
      aria-label="Радар спасательной связи"
    >
      <defs>
        <pattern
          id="rescue-grid"
          width="30"
          height="30"
          x="58"
          y="27"
          patternUnits="userSpaceOnUse"
        >
          <path d="M30 0H0V30" fill="none" stroke="#ab95cf" strokeOpacity=".24" />
        </pattern>
        <radialGradient id="coverage">
          <stop stopColor="#92ffe4" stopOpacity=".04" />
          <stop offset="1" stopColor="#87f3de" stopOpacity=".21" />
        </radialGradient>
      </defs>
      <rect x="28" y="16" width="585" height="292" rx="12" fill="url(#rescue-grid)" />
      {[0, 3, 6, 9, 12, 15, 18].map((x) => (
        <text key={x} x={px(x)} y="323" textAnchor="middle">
          {x}
        </text>
      ))}
      {[0, 3, 6, 9].map((y) => (
        <text key={y} x="16" y={py(y) + 4}>
          {y}
        </text>
      ))}
      {site && (
        <g key={sector.name + choice}>
          <circle
            cx={px(site[0])}
            cy={py(site[1])}
            r={sector.radius * 30}
            fill="url(#coverage)"
            stroke="#92e2cd"
            strokeDasharray="4 4"
          />
          <g transform={`translate(${px(site[0])} ${py(site[1])})`}>
            <circle
              className={styles.pulse}
              r={sector.radius * 30}
              fill="none"
              stroke="#b3ffea"
            />
          </g>
        </g>
      )}
      {sector.crews.map((crew, index) => {
        const active = site && inRange(site, crew, sector.radius)
        return (
          <g key={index}>
            {active && site && (
              <path
                d={`M${px(site[0])} ${py(site[1])}L${px(crew[0])} ${py(crew[1])}`}
                stroke="#a9f8dd"
                strokeDasharray="3 4"
              />
            )}
            <g transform={`translate(${px(crew[0])} ${py(crew[1])})`}>
              <path d="M0-8L8 0L0 8L-8 0Z" fill={active ? '#98efd1' : '#ffce87'} />
              <text x="12" y="5" className={styles.value}>
                {crew[2]}
              </text>
            </g>
          </g>
        )
      })}
      {sector.sites.map(([x, y], i) => (
        <g
          role="button"
          aria-label={`Разведать площадку ${i}, координаты X ${x}, Y ${y}`}
          aria-pressed={choice === i}
          tabIndex={0}
          key={i}
          className={styles.site}
          transform={`translate(${px(x)} ${py(y)})`}
          onClick={() => onSelect(i)}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              onSelect(i)
            }
          }}
        >
          <rect
            x="-15"
            y="-15"
            width="30"
            height="30"
            rx="8"
            fill={i === choice ? '#497d74' : '#362942'}
            stroke={i === choice ? '#a1f2cf' : '#f6cf91'}
          />
          <text textAnchor="middle" y="5">
            {i}
          </text>
        </g>
      ))}
    </svg>
  )
}
