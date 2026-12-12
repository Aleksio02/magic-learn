import styles from './BridgeLevel.module.css'

import { coordinates, starPositions } from './starMap'

export function AtlasGrid({ selected }: { selected: number }) {
  const [x, y] = starPositions[selected]
  return (
    <g className={styles.grid} pointerEvents="none" aria-hidden="true">
      <defs>
        <pattern
          id="atlas-grid"
          width="40"
          height="20"
          x="86"
          y="225"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 20V0H40"
            fill="none"
            stroke="#cfb4ff"
            strokeOpacity=".36"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect x="86" y="45" width="720" height="180" fill="url(#atlas-grid)" />
      <path d="M86 46V225H812" fill="none" stroke="#cab5ef" />
      <text x="66" y="54">
        y
      </text>
      <text x="815" y="229">
        x
      </text>
      <path d={`M86 ${y}H${x}V225`} fill="none" stroke="#ffd28b" strokeDasharray="4 4" />
      <circle cx={x} cy={y} r="22" fill="none" stroke="#ffdf91" />
      <text x={x} y="246" textAnchor="middle">
        {coordinates[selected][0]}
      </text>
      <text x="68" y={y + 4}>
        {coordinates[selected][1]}
      </text>
    </g>
  )
}

const digits = [
  [
    [0, 12],
    [12, 0],
    [32, 0],
    [42, 10],
    [40, 20],
    [0, 51],
    [42, 51],
  ],
  [
    [58, 0],
    [105, 0],
    [76, 51],
  ],
]

export function Constellation() {
  return (
    <g transform="translate(432 25)" aria-label="Созвездие 27">
      <ellipse cx="46" cy="27" rx="125" ry="36" fill="url(#atlas-light)" />
      {digits.map((points, index) => (
        <g key={index}>
          <polyline
            points={points.map((p) => p.join(',')).join(' ')}
            pathLength="1"
            className={styles.figure}
          />
          {points.map(([x, y]) => (
            <path
              key={x + ',' + y}
              transform={`translate(${x} ${y})`}
              d="M0-5Q1-1 5 0Q1 1 0 5Q-1 1-5 0Q-1-1 0-5Z"
              fill="#fff3b9"
            />
          ))}
        </g>
      ))}
    </g>
  )
}
