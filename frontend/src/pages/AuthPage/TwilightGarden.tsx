import styles from './AuthBackdrop.module.css'

function FloweringBough() {
  return (
    <g>
      <path
        d="M-22 284Q64 225 82 138Q126 112 186 45Q127 100 84 112Q96 75 78 0Q91 127 31 175L-20 209Z"
        fill="#23184b"
      />
      <path
        d="M41 206Q148 166 171 122Q141 162 47 188M64 157Q5 104 32 28Q0 90 44 168"
        fill="#332058"
      />
      {[
        [12, 21, 1],
        [59, 43, 0.83],
        [103, 38, 0.68],
        [142, 58, 0.65],
        [177, 36, 0.52],
        [211, 25, 0.4],
        [128, 81, 0.48],
        [31, 93, 0.7],
        [1, 147, 0.68],
        [149, 137, 0.52],
        [180, 114, 0.38],
        [204, 104, 0.27],
        [102, 164, 0.36],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            fill="url(#blooms)"
            d="M-60 12Q-77-21-46-27Q-34-60-6-44Q21-63 40-28Q77-25 62 7Q76 38 29 32Q8 58-19 34Q-57 43-60 12"
          />
          <path
            fill="#f3a5cc"
            opacity=".5"
            d="M-52-12Q-48-31-30-21Q-19-40-7-28Q-33-20-52-12M3-34Q24-47 35-20Q22-30 3-34"
          />
          <use href="#blossom" x="-14" y="-10" />
          <use href="#blossom" transform="translate(20 6) scale(.7)" />
          <use href="#blossom" transform="translate(-34 8) scale(.45)" />
        </g>
      ))}
      <path
        fill="#ffb5ce"
        d="M101 110q18-20 22-12q-4 9-22 12M206 76q12-19 19-17q-2 12-19 17M71 197q18-17 26-11q-5 8-26 11"
      />
    </g>
  )
}

export function TwilightGarden() {
  return (
    <>
      <svg className={styles.garden} viewBox="0 0 360 460" focusable="false">
        <defs>
          <linearGradient id="blooms" x2="0" y2="1">
            <stop stopColor="#e687bf" />
            <stop offset=".5" stopColor="#9b519f" />
            <stop offset="1" stopColor="#523382" />
          </linearGradient>
          <radialGradient id="lanternGlow">
            <stop stopColor="#fff2b0" />
            <stop offset=".4" stopColor="#ff9e74" stopOpacity=".6" />
            <stop offset="1" stopColor="#ff9e74" stopOpacity="0" />
          </radialGradient>
          <g id="blossom">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                transform={`rotate(${deg})`}
                fill="#ffbed6"
                d="M0 0Q-10-10-2-14L0-11L3-14Q10-9 0 0"
              />
            ))}
            <circle r="3" fill="#ffe895" />
          </g>
          <g id="light">
            <circle r="69" fill="url(#lanternGlow)" />
            <path
              d="M0-38L20-10L13 19L0 33L-13 19L-20-10Z"
              fill="#ffb16b"
              stroke="#573165"
              strokeWidth="3"
            />
            <path d="M0-27L10-10L7 16L0 24L-7 16L-10-10Z" fill="#fff3b1" />
            <path fill="#633466" d="M-24-11L0-39L24-11L0-19ZM-18 17L0 33L18 17L0 23Z" />
            <path stroke="#ffda91" strokeWidth="2" d="M0 31V61M-4 45V63M4 45V63" />
            <path fill="#fff3ae" d="M0 62L4 73L0 85L-4 73Z" />
          </g>
        </defs>
        <g transform="translate(360 0) scale(-1 1)">
          <g className={styles.swing}>
            <path stroke="#ffcd9c" strokeWidth="2" d="M72 138V253M164 109V177" />
            <use href="#light" x="72" y="284" />
            <use href="#light" transform="translate(164 203) scale(.73)" />
          </g>
          <FloweringBough />
        </g>
      </svg>
      <svg className={styles.bough} viewBox="0 0 320 310" focusable="false">
        <g transform="translate(-36 310) rotate(-52) scale(1.25)">
          <FloweringBough />
        </g>
      </svg>
    </>
  )
}
