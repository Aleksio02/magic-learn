import { memo } from 'react'
import styles from './MapAtmosphere.module.css'

const stars = [
  [185, 93],
  [884, 69],
  [1158, 86],
  [1522, 191],
  [438, 274],
  [325, 225],
  [595, 116],
  [780, 259],
  [1310, 618],
  [407, 676],
  [230, 524],
  [943, 643],
]

export const MapAtmosphere = memo(function MapAtmosphere({ region }: { region: number }) {
  return (
    <div data-valley={region === 0} className={styles.sky} aria-hidden="true">
      <svg viewBox="0 0 1586 992" preserveAspectRatio="none" focusable="false">
        <defs>
          <image
            id="valley"
            href="/map-night.webp"
            width="1586"
            height="992"
            preserveAspectRatio="none"
          />
          <clipPath id="mist">
            <path d="M0 545Q65 552 86 617Q130 620 145 674Q262 630 327 756Q430 726 515 805L915 864Q990 799 1058 783Q1130 700 1218 737Q1250 713 1290 725Q1340 625 1456 645Q1490 554 1586 547V992H0Z" />
          </clipPath>
          <clipPath id="foreground">
            <path d="M0 680Q92 670 143 746Q205 738 224 796Q354 780 460 830Q580 750 709 837Q804 826 897 885Q1040 767 1207 849L1250 849Q1310 771 1417 791Q1470 700 1586 714V992H0Z" />
          </clipPath>
          <radialGradient id="warm">
            <stop stopColor="#ffdda6" stopOpacity=".78" />
            <stop offset="1" stopColor="#ffc976" stopOpacity="0" />
          </radialGradient>
        </defs>
        <use href="#valley" />
        <use href="#valley" clipPath="url(#mist)" className={styles.mist} />
        <use href="#valley" clipPath="url(#foreground)" className={styles.front} />
        {Array.from({ length: 5 }, (_, i) => (
          <svg
            key={i}
            width="1586"
            height="992"
            overflow="hidden"
            className={styles.landscape}
            opacity={region === i + 1 ? 1 : 0}
          >
            <image
              href={i === 4 ? (region >= 4 ? '/citadel.webp' : undefined) : '/regions.webp'}
              x={i % 2 ? -1586 : 0}
              y={i === 2 || i === 3 ? -992 : 0}
              width={i === 4 ? 1586 : 3172}
              height={i === 4 ? 992 : 1984}
              preserveAspectRatio="none"
            />
          </svg>
        ))}
        {!region && (
          <ellipse
            cx="1146"
            cy="346"
            rx="56"
            ry="50"
            fill="url(#warm)"
            className={styles.light}
          />
        )}
        {stars.map(([left, top], index) => (
          <g key={left} transform={'translate(' + left + ' ' + top + ')'}>
            <path
              className={styles.star}
              style={{ animationDelay: '-' + index * 1.21 + 's' }}
              fill="#ffe4a8"
              d="M0-12Q2-2 12 0Q2 2 0 12Q-2 2-12 0Q-2-2 0-12Z"
            />
          </g>
        ))}
      </svg>
      {Array.from({ length: 24 }, (_, i) => (
        <i
          key={i}
          className={styles.mote}
          style={{
            left: ((i * 37) % 100) + '%',
            top: 35 + ((i * 19) % 62) + '%',
            animationDelay: -i * 1.71 + 's',
            animationDuration: 6 + (i % 6) + 's',
          }}
        />
      ))}
    </div>
  )
})
