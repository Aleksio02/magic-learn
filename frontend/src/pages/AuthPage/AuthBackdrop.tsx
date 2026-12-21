import { TwilightGarden } from './TwilightGarden'
import { MoonCastle } from './MoonCastle'
import styles from './AuthBackdrop.module.css'

const stars = [
  [6, 17, 13],
  [25, 12, 17],
  [41, 19, 10],
  [47, 7, 6],
  [33, 27, 8],
  [4, 56, 11],
  [43, 64, 15],
  [90, 13, 16],
  [96, 47, 10],
  [91, 74, 7],
  [37, 83, 9],
  [15, 75, 8],
]

export function AuthBackdrop() {
  return (
    <div className={styles.frame} aria-hidden="true">
      <MoonCastle />
      <svg
        className={styles.banks}
        viewBox="0 0 1440 600"
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <linearGradient id="lilac" x2="0" y2="1">
            <stop stopColor="#df89c7" />
            <stop offset=".58" stopColor="#9866cb" />
            <stop offset="1" stopColor="#513e99" />
          </linearGradient>
          <linearGradient id="blueMist" x2="0" y2="1">
            <stop stopColor="#9866cc" />
            <stop offset="1" stopColor="#38276d" />
          </linearGradient>
          <path
            id="cloudBank"
            d="M-80 70Q5 15 71 116Q141 93 178 166Q248 137 292 211Q375 168 438 242Q554 199 610 287Q704 229 789 270Q830 194 929 205Q977 128 1060 182Q1085 93 1201 122Q1244 71 1320 90Q1383-10 1520 9V700H-80Z"
          />
        </defs>
        <use href="#cloudBank" fill="url(#lilac)" className={styles.far} />
        <g transform="translate(1440 124) scale(-1 1)">
          <use href="#cloudBank" fill="url(#blueMist)" className={styles.near} />
        </g>
        <path
          d="M0 334Q77 309 110 411Q189 377 252 462Q346 425 400 501Q508 446 619 542Q731 481 803 512Q910 403 995 454Q1112 362 1213 422Q1268 323 1345 358Q1380 288 1440 294V600H0Z"
          fill="#492d81"
        />
        <path
          d="M0 428Q86 426 137 509Q206 468 270 550Q362 506 452 578Q527 555 606 600H0ZM893 600Q994 534 1088 559Q1174 478 1240 521Q1310 423 1375 457Q1395 407 1440 404V600Z"
          fill="#2a2058"
        />
      </svg>
      <TwilightGarden />
      {stars.map(([x, y, size], i) => (
        <i
          key={x}
          className={styles.star}
          style={{ left: x + '%', top: y + '%', width: size, animationDelay: -i * 1.35 + 's' }}
        />
      ))}
      {Array.from({ length: 42 }, (_, i) => (
        <span
          key={i}
          className={styles.petal}
          style={{
            left: ((i * 37) % 100) + '%',
            top: ((i * 23) % 100) + '%',
            animationDelay: -i * 1.73 + 's',
            animationDuration: 12 + (i % 9) + 's',
          }}
        />
      ))}
    </div>
  )
}
