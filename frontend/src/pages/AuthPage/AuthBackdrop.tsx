import { useId } from 'react'
import styles from './AuthBackdrop.module.css'

// Positions follow the highlights in the painted sky, in scene coordinates.
const glints = [
  [36, 23, 8],
  [264, 27, 4],
  [521, 24, 6],
  [598, 80, 8],
  [41, 190, 5],
  [594, 290, 5],
  [374, 342, 3],
] as const

export function AuthBackdrop() {
  const id = useId()
  const spark = id + '-star'

  return (
    <div className={styles.frame} aria-hidden="true">
      <svg
        className={styles.scene}
        viewBox="0 0 640 360"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <radialGradient id={id + '-soft-edge'}>
            <stop offset=".76" stopColor="white" />
            <stop offset="1" stopColor="black" />
          </radialGradient>
          <mask
            id={id + '-castle-mask'}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="220"
            height="250"
          >
            <ellipse cx="89" cy="114" rx="117" ry="116" fill={`url(#${id}-soft-edge)`} />
          </mask>
          <path id={spark} d="M0-1Q.12-.13 1 0Q.12.13 0 1Q-.12.13-1 0Q-.12-.13 0-1Z" />
          <radialGradient id={id + '-mist'}>
            <stop stopColor="#b382ff" stopOpacity=".23" />
            <stop offset="1" stopColor="#b382ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <image
          id={id + '-landscape'}
          href={import.meta.env.BASE_URL + 'auth-night.png'}
          width="640"
          height="360"
          preserveAspectRatio="none"
        />
        <g mask={`url(#${id}-castle-mask)`}>
          <g className={styles.castle}>
            <use href={'#' + id + '-landscape'} />
            <ellipse
              className={styles.windowLight}
              cx="88"
              cy="83"
              rx="1.1"
              ry="2.1"
              fill="#ffdb9a"
            />
          </g>
        </g>
        <ellipse
          className={styles.haze}
          cx="178"
          cy="271"
          rx="120"
          ry="55"
          fill={`url(#${id}-mist)`}
        />
        {glints.map(([x, y, radius], index) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${radius})`}>
            <use
              href={'#' + spark}
              className={styles.glint}
              fill="#fff1bc"
              style={{ animationDelay: `-${index * 1.7}s` }}
            />
          </g>
        ))}
        <g fill="#ffda94">
          {[
            [71, 235],
            [107, 211],
            [173, 247],
            [222, 198],
            [246, 266],
            [561, 229],
            [600, 265],
          ].map(([x, y], index) => (
            <circle
              className={styles.mote}
              key={x}
              cx={x}
              cy={y}
              r={index % 2 ? 0.75 : 1}
              style={{ animationDelay: `-${index * 1.9}s` }}
            />
          ))}
        </g>
        <g fill="#362574">
          <path
            className={styles.clouds}
            d="M-25 345Q-9 323 11 333Q26 311 47 331Q65 325 73 344Q92 333 106 352Q125 344 136 365H-25Z"
          />
          <path
            className={styles.eastClouds}
            d="M506 366Q520 344 536 355Q544 331 566 342Q577 313 601 329Q621 302 644 321L662 368Z"
          />
        </g>
      </svg>
    </div>
  )
}
