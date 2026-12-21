import { useId } from 'react'
import styles from './RouteStatus.module.css'

const stars = [
  [6, 28, 12],
  [12, 12, 23],
  [23, 20, 10],
  [34, 12, 14],
  [16, 59, 18],
  [29, 43, 23],
  [38, 70, 10],
  [65, 25, 11],
  [73, 50, 16],
  [86, 18, 25],
  [91, 35, 10],
  [96, 10, 9],
  [64, 78, 13],
  [80, 82, 15],
  [9, 78, 16],
]

export function NightSky() {
  const id = useId()
  return (
    <div className={styles.sky} aria-hidden="true">
      <svg height="0" width="0">
        <defs>
          {['#8860e2', '#593aac', '#352568'].map((color, layer) => (
            <linearGradient key={color} id={id + 'mist' + layer} x2="0" y2="1">
              <stop stopColor={color} />
              <stop offset="1" stopColor="#22174f" />
            </linearGradient>
          ))}
          <g id={id + 'clouds'}>
            <path d="M0 5Q87 12 94 99Q146 81 173 156Q249 141 259 224Q337 180 384 276Q421 234 463 277Q543 225 579 320H0Z" />
          </g>
          <g id={id + 'spire'}>
            <path fill="#554297" d="M-11 0v-62h22V0" />
            <path fill="#392c78" d="M0 0v-62h11V0" />
            <path fill="#8060ce" d="M-16-59L0-108L16-59L0-65Z" />
            <path fill="#493985" d="M0-108L16-59L0-65Z" />
            <path fill="#ffd691" d="M-6-38v-11l2-4 2 4v11ZM4-19v-9l2-4 2 4v9Z" />
            <path stroke="#b48bdf" d="M0-108v-9" />
            <circle cy="-116" r="2" fill="#ffe1ae" />
          </g>
          <symbol id={id + 'castle'} viewBox="0 0 240 264">
            <path
              fill="#2b2266"
              d="M12 159L48 210L55 206L77 235L90 224L115 264L162 213L169 220L201 183L206 190L228 159Z"
            />
            <path
              fill="#433180"
              d="M12 159L55 206L42 160L115 264L95 167L149 163L137 207L180 168L169 220L201 163Z"
            />
            <path fill="#7753bc" d="M12 159Q100 135 228 159L182 168L101 173L42 166Z" />
            <use href={'#' + id + 'spire'} transform="translate(78 152) scale(.8)" />
            <use href={'#' + id + 'spire'} transform="translate(142 154) scale(1.05)" />
            <use href={'#' + id + 'spire'} transform="translate(113 153) scale(1.28)" />
            <path fill="#48367e" d="M62 152v-22l13-14 17 12 25-32 31 32 19-9 12 19v14Z" />
            <path fill="#7355b4" d="M93 156v-33l24-27 21 27v33Z" />
            <path fill="#ffbc86" d="M110 156v-18q0-5 7-10q7 5 7 10v18Z" />
            <use href={'#' + id + 'spire'} transform="translate(164 157) scale(.67)" />
            <use href={'#' + id + 'spire'} transform="translate(53 156) scale(.5)" />
            <path
              fill="#3c2a75"
              d="M21 157q6-19 18-13q16-16 24 0q14-5 23 10l-25 6Zm128-2q7-13 22-9q12-19 22-3q17-4 21 15Z"
            />
          </symbol>
        </defs>
      </svg>
      {stars.map(([left, top, size], index) => (
        <i
          key={left}
          className={styles.star}
          style={{
            left: left + '%',
            top: top + '%',
            width: size,
            animationDelay: -index * 1.7 + 's',
          }}
        />
      ))}
      {[false, true].map((right) => (
        <div key={String(right)} className={right ? styles.east : styles.west}>
          <svg className={styles.castle} viewBox="0 0 240 264">
            <use href={'#' + id + 'castle'} />
          </svg>
          {[0, 1, 2].map((layer) => (
            <svg
              key={layer}
              className={styles.cloud}
              viewBox="0 0 580 320"
              preserveAspectRatio="none"
            >
              <use href={'#' + id + 'clouds'} fill={'url(#' + id + 'mist' + layer + ')'} />
            </svg>
          ))}
        </div>
      ))}
    </div>
  )
}

export function Portal() {
  return (
    <svg viewBox="0 0 400 320" className={styles.portal} fill="none" aria-hidden="true">
      <g stroke="currentColor">
        <circle cx="200" cy="161" r="133" opacity=".23" />
        <circle
          cx="200"
          cy="161"
          r="124"
          opacity=".42"
          strokeDasharray="1 9"
          strokeWidth="3"
          className={styles.runes}
        />
        <path d="M39 184Q52 51 164 30M361 184Q348 51 236 30" opacity=".54" />
        <path
          d="M200 6Q203 24 218 28Q203 32 200 50Q196 32 182 28Q196 24 200 6Z"
          fill="currentColor"
          className={styles.gem}
        />
        <ellipse cx="200" cy="263" rx="162" ry="33" opacity=".35" />
        <ellipse cx="200" cy="263" rx="131" ry="24" opacity=".7" />
        <ellipse cx="200" cy="263" rx="105" ry="18" strokeDasharray="74 8 3 8" />
        <path
          d="M38 255l6 8-6 8-6-8ZM362 255l6 8-6 8-6-8ZM200 285l9 11-9 11-9-11Z"
          fill="currentColor"
        />
      </g>
      <g fill="currentColor" className={styles.sparks}>
        <path d="M86 90l4 10 9 4-9 3-4 11-4-11-9-3 9-4ZM311 169l5 14 13 5-13 5-5 13-5-13-13-5 13-5Z" />
        <circle cx="107" cy="190" r="3" />
        <circle cx="293" cy="79" r="3" />
        <circle cx="55" cy="162" r="2" />
      </g>
    </svg>
  )
}
