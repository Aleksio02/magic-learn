import styles from './Mascot.module.css'

export type MascotState =
  'idle' | 'reading' | 'thinking' | 'happy' | 'surprised' | 'sleeping' | 'celebration'

export function Palette({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={id + 'fur'} cx=".5" cy=".35" r=".7">
        <stop stopColor="#fff5df" />
        <stop offset=".73" stopColor="#ffe7d6" />
        <stop offset="1" stopColor="#ffceb9" />
      </radialGradient>
      <linearGradient id={id + 'ear'} x2=".3" y2="1">
        <stop stopColor="#ffa980" />
        <stop offset="1" stopColor="#ffc9a9" />
      </linearGradient>
      <linearGradient id={id + 'iris'} x2=".12" y2="1">
        <stop stopColor="#22132f" />
        <stop offset=".57" stopColor="#442748" />
        <stop offset="1" stopColor="#886087" />
      </linearGradient>
      <linearGradient id={id + 'gold'} x2=".7" y2="1">
        <stop stopColor="#fff7b2" />
        <stop offset=".45" stopColor="#ffb747" />
        <stop offset="1" stopColor="#ee7942" />
      </linearGradient>
      <linearGradient id={id + 'scarf'} x2=".4" y2="1">
        <stop stopColor="#281433" />
        <stop offset=".7" stopColor="#44254e" />
        <stop offset="1" stopColor="#694076" />
      </linearGradient>
      <path id={id + 'spark'} d="M0-15Q3-3 12 0Q3 3 0 15Q-3 3-12 0Q-3-3 0-15Z" />
    </defs>
  )
}

function Ear({ id, right = false }: { id: string; right?: boolean }) {
  return (
    <g transform={right ? 'translate(542 0) scale(-1 1)' : undefined}>
      <g className={right ? styles.rightEar : styles.leftEar}>
        <path
          d="M164 213C116 187 122 95 158 24Q159 20 163 23C208 49 243 101 255 139L222 206Z"
          fill={`url(#${id}ear)`}
          stroke="#49283f"
          strokeWidth="4.6"
        />
        <path d="M160 25Q191 74 190 135L245 124Q218 61 160 25Z" fill="#915f6b" />
        <path
          d="M185 92Q200 95 216 110L226 85Q240 105 247 128L157 201Q143 191 136 166Q147 176 163 179Z"
          fill="#ffe5d4"
        />
        <path
          d="M221 126Q190 98 165 106Q166 124 180 132Q166 130 157 139Q169 163 191 161Z"
          fill="#fff1df"
        />
        <path d="M149 194Q174 154 204 146L162 204Z" fill="#e69f89" />
      </g>
    </g>
  )
}

function Eye({
  id,
  x,
  mirror,
  state,
}: {
  id: string
  x: number
  mirror: boolean
  state: MascotState
}) {
  const closed = state === 'sleeping'
  const smile = state === 'happy' || state === 'celebration'
  const clip = id + 'eye' + x
  return (
    <g transform={`translate(${x} 233)`}>
      <g transform={mirror ? 'scale(-1 1)' : undefined}>
        <path className={styles.brow} fill="#e9ac99" d="M15-51Q28-51 31-37Q18-41 15-51Z" />
        {closed || smile ? (
          <path
            d={
              closed
                ? 'M-28 4Q-4 27 25 7Q22 25-2 25Q-24 24-28 4Z'
                : 'M-31-3C-18-28 22-24 29 9Q29 19 23 14Q6-15-26 5Z'
            }
            fill="#2c1837"
          />
        ) : (
          <g className={styles.blink}>
            <clipPath id={clip}>
              <path d="M-25 9C-24-20-4-31 13-25C33-15 38 23 17 30Q-13 34-25 9Z" />
            </clipPath>
            <g clipPath={`url(#${clip})`}>
              <rect x="-32" y="-35" width="70" height="70" fill="#fffbf2" />
              <path d="M-26 12Q-12-17 26-9L20-36H-30Z" fill="#efd5cf" />
              <g transform={mirror ? 'scale(-1 1)' : undefined}>
                <g className={styles.gaze}>
                  <g transform={mirror ? 'scale(-1 1)' : undefined}>
                    <ellipse
                      cx="11"
                      cy="1"
                      rx="20"
                      ry="30"
                      fill={`url(#${id}iris)`}
                      stroke="#321d39"
                      strokeWidth="1.7"
                    />
                    <ellipse cx="11" cy="-4" rx="12" ry="18" fill="#24152f" opacity=".58" />
                    <path
                      d="M-6 14Q10-6 28 13Q12 8 11 22Q9 11-6 14"
                      fill="#93698b"
                      opacity=".61"
                    />
                    <use
                      href={'#' + id + 'spark'}
                      transform="translate(13 -2) scale(.5 .63)"
                      fill="#fff4d5"
                    />
                    <circle cx="4" cy="-15" r="3" fill="white" opacity=".85" />
                    <circle cx="19" cy="18" r="2" fill="#ffc996" />
                  </g>
                </g>
              </g>
            </g>
            <path d="M-31-1C-21-46 26-39 30-7C18-32-14-26-22 17Q-30 6-31-1Z" fill="#281634" />
          </g>
        )}
        <ellipse cx="-23" cy="27" rx="13" ry="5" fill="#ff9d90" opacity=".32" />
      </g>
    </g>
  )
}

export function Face({ id, state }: { id: string; state: MascotState }) {
  const happy = state === 'happy' || state === 'celebration'
  return (
    <g className={styles.head}>
      <g className={styles.tilt}>
        <Ear id={id} />
        <Ear id={id} right />
        <path
          fill={`url(#${id}fur)`}
          d="M158 200Q188 111 271 112Q354 111 384 200Q401 192 420 196Q414 218 397 224Q411 237 429 241Q417 264 393 268L401 285Q378 289 354 280Q326 301 271 301Q216 301 188 280Q164 289 141 285L149 268Q125 264 113 241Q131 237 145 224Q128 218 122 196Q141 192 158 200Z"
        />
        {[false, true].map((right) => (
          <g
            key={String(right)}
            transform={right ? 'translate(542 0) scale(-1 1)' : undefined}
          >
            <path
              d="M115 242Q138 263 171 242L164 260L176 259Q190 289 244 299Q205 295 187 281L141 285L149 268Q125 263 115 242Z"
              fill="#f8c7b3"
            />
            <path
              d="M248 114Q259 111 271 112M145 196Q136 194 122 196Q128 218 145 224Q131 237 113 241Q125 264 149 268L141 285Q164 289 187 281Q216 301 271 301"
              stroke="#48273f"
              strokeWidth="4.5"
              fill="none"
            />
            <path
              d="M143 193Q152 198 158 200Q171 165 202 147Q177 166 160 204Q149 202 143 193"
              fill="#e8a18c"
            />
          </g>
        ))}
        <g className={styles.mark}>
          <use
            href={'#' + id + 'spark'}
            transform="translate(271 166) scale(2 2.12)"
            fill="#ffb757"
            stroke="#fff4d1"
            strokeWidth=".8"
          />
          <use
            href={'#' + id + 'spark'}
            transform="translate(271 166) scale(.81 .86)"
            fill="#fff0b7"
          />
        </g>
        <Eye id={id} x={212} mirror={false} state={state} />
        <Eye id={id} x={330} mirror state={state} />
        <path d="M264 258Q271 254 278 258Q279 261 271 264Q263 261 264 258Z" fill="#47253e" />
        {happy ? (
          <g>
            <path
              fill="#b5394c"
              d="M255 269Q262 272 271 268Q280 272 287 269Q286 291 271 291Q256 291 255 269Z"
            />
            <path fill="#ff8980" d="M259 284Q271 271 283 284Q272 297 259 284Z" />
          </g>
        ) : state === 'surprised' ? (
          <ellipse cx="271" cy="280" rx="8" ry="11" fill="#bb4750" />
        ) : (
          <path
            d={
              state === 'thinking'
                ? 'M265 276L273 272L277 277'
                : 'M263 274Q266 277 271 272Q276 277 279 274'
            }
            fill="none"
            stroke="#e29483"
            strokeWidth="2.8"
          />
        )}
      </g>
    </g>
  )
}
