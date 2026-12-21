import styles from './AuthBackdrop.module.css'

export function MoonCastle() {
  return (
    <svg className={styles.palace} viewBox="0 0 480 380" focusable="false">
      <defs>
        <linearGradient id="lunar" x2="0" y2="1">
          <stop stopColor="#ffe7cc" />
          <stop offset="1" stopColor="#ff9cbd" />
        </linearGradient>
        <linearGradient id="slate" x2=".8" y2="1">
          <stop stopColor="#302054" />
          <stop offset=".6" stopColor="#512d85" />
          <stop offset="1" stopColor="#9951ac" />
        </linearGradient>
        <linearGradient id="facade" x2="0" y2="1">
          <stop stopColor="#492a73" />
          <stop offset="1" stopColor="#9b60ad" />
        </linearGradient>
        <linearGradient id="stained" x2="0" y2="1">
          <stop stopColor="#fff4b1" />
          <stop offset=".55" stopColor="#ffbf8f" />
          <stop offset="1" stopColor="#e873ac" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#ffaabd" stopOpacity=".95" />
          <stop offset="1" stopColor="#ffabc3" stopOpacity="0" />
        </radialGradient>
        <path id="window" fill="url(#stained)" d="M-4 0V-14Q-4-19 0-22Q4-19 4-14V0Z" />
        <g id="spire">
          <path fill="#442866" d="M-17 0H17V118H-17Z" />
          <path fill="url(#facade)" d="M-10 0H17V118H-10Z" />
          <path fill="#c47cb0" d="M10 0H17V118H10Z" />
          <path fill="url(#slate)" d="M-25 0Q-7-28 0-80Q6-30 25 0L17 6H-17Z" />
          <path fill="#b271b3" d="M0-80Q6-30 25 0L8-4Z" />
          <path fill="#75429a" d="M0-80L-5-5L8-4Z" />
          <path fill="#faaf99" d="M-25 0L0-6L25 0L0-3Z" />
          <path fill="#302050" d="M-20 5H20L16 10H-16ZM-21 46H21L16 55H-16Z" />
          <path fill="#e58eb0" d="M-21 46H21V49H-21Z" />
          <use href="#window" y="39" />
          <use href="#window" y="87" x="-4" />
          <path d="M0-94V-73" stroke="#794480" strokeWidth="2" />
          <circle r="3" cy="-93" fill="#ffb57d" />
        </g>
        <path
          id="pine"
          fill="#56317c"
          d="M0-59L10-28L6-29L16-9L11-11L21 6H-21L-10-12L-16-9L-6-29L-10-28Z"
        />
        <path id="glint" fill="#fff5bf" d="M0-14Q1-2 11 0Q1 2 0 14Q-1 2-11 0Q-1-2 0-14Z" />
      </defs>
      <circle cx="210" cy="199" r="209" fill="url(#halo)" />
      <circle cx="210" cy="199" r="151" fill="url(#lunar)" />
      <g fill="none" stroke="#ffe0bf" opacity=".66">
        <circle cx="210" cy="199" r="161" />
        <circle cx="210" cy="199" r="169" strokeDasharray="1 9" strokeWidth="2" />
        <ellipse cx="226" cy="188" rx="226" ry="38" transform="rotate(-16 226 188)" />
        <path d="M0 191H115M27 183H85M304 166H421M327 172H385" strokeWidth="2" />
      </g>
      <g className={styles.beacon}>
        <use href="#glint" x="210" y="30" />
        <use href="#glint" x="362" y="126" />
        <use href="#glint" x="60" y="242" />
      </g>
      <path
        d="M23 263Q68 220 107 239Q126 201 171 240L327 231Q371 188 445 266L480 360H0Z"
        fill="#bf75ae"
      />
      <g opacity=".75">
        {[83, 121, 174, 245, 289, 328].map((x, i) => (
          <use
            key={x}
            href="#spire"
            transform={`translate(${x} ${[219, 182, 155, 167, 174, 220][i]}) scale(.53)`}
          />
        ))}
      </g>
      <use href="#spire" transform="translate(210 152) scale(1.18)" />
      <path fill="#bd497f" d="M210 42Q226 36 241 46L230 47L238 54Q229 48 210 52Z" />
      <use href="#spire" transform="translate(155 188) scale(.92)" />
      <use href="#spire" transform="translate(264 180) scale(.98)" />
      <path fill="url(#slate)" d="M105 240L143 197H278L314 240Z" />
      <path fill="url(#facade)" d="M102 233H319V302H102Z" />
      <g className={styles.windows}>
        {[128, 144, 161, 256, 274, 290].map((x) => (
          <use key={x} href="#window" x={x} y="265" />
        ))}
      </g>
      <path d="M166 294V218L210 161L254 218V294" fill="#39235e" />
      <path d="M174 294V222L210 177L246 222V294" fill="#6c3e90" />
      <path d="M159 226L210 159L261 226L210 170Z" fill="#f3a5a6" />
      <circle cx="210" cy="210" r="16" fill="#402763" stroke="#e195a4" strokeWidth="3" />
      <use href="#glint" x="210" y="210" />
      <path d="M187 295V260Q187 242 210 229Q233 242 233 260V295Z" fill="#402763" />
      <path d="M193 295V260Q193 248 210 236Q227 248 227 260V295Z" fill="url(#stained)" />
      <path d="M210 238V294M193 262H227" stroke="#bb6c95" strokeWidth="2" />
      <use href="#spire" transform="translate(104 226) scale(.72)" />
      <use href="#spire" transform="translate(310 222) scale(.78)" />
      <use href="#spire" transform="translate(169 238) scale(.61)" />
      <use href="#spire" transform="translate(251 238) scale(.59)" />
      <path d="M0 317Q98 248 211 289Q267 287 302 321L480 373V380H0Z" fill="#623c93" />
      <path
        fill="#4a2d77"
        d="M205 290L480 257V340H450V309Q435 266 411 313V353H393V318Q373 273 350 321V363H330V327Q310 281 283 331V374H205Z"
      />
      <path fill="#ffbd98" d="M198 288L480 256V260L198 294Z" />
      {[0, 26, 52, 68, 89, 116, 143, 313, 339, 421, 448, 469].map((x, i) => (
        <use
          key={x}
          href="#pine"
          transform={`translate(${x} ${308 + (i % 3) * 7}) scale(${0.55 + (i % 4) * 0.24})`}
        />
      ))}
      <path d="M0 297Q89 270 211 329T480 313V380H0" fill="#663a98" />
    </svg>
  )
}
