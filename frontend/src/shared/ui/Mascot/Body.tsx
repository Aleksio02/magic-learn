import styles from './Mascot.module.css'

export function Tail({ id }: { id: string }) {
  return (
    <g className={styles.tail}>
      <path
        d="M225 378C187 340 121 385 123 341Q84 369 107 424L96 419C110 494 220 496 239 444Z"
        stroke="#48273f"
        strokeWidth="4.6"
        fill={`url(#${id}fur)`}
      />
      <path
        d="M213 376Q171 353 155 373Q143 392 153 411L135 423Q142 458 174 462L157 472Q199 484 226 448Z"
        fill="#f7c5b2"
      />
      <path d="M122 346Q113 365 138 370Q117 370 113 383Q111 359 122 346Z" fill="#fff9e9" />
    </g>
  )
}

export function Body({ id, raised }: { id: string; raised?: 'left' | 'right' }) {
  return (
    <>
      <path
        d="M220 310C199 361 169 426 210 469Q254 482 332 469C374 429 340 350 322 310Z"
        fill={`url(#${id}fur)`}
        stroke="#48273f"
        strokeWidth="4.5"
      />
      <path
        fill="#f1b6a4"
        d="M211 422Q225 443 243 439L246 396L271 419L295 395L298 439Q322 442 331 419L326 462Q264 480 218 462Z"
      />
      {[false, true].map((right) => (
        <g key={String(right)} transform={right ? 'translate(542 0) scale(-1 1)' : undefined}>
          <path
            d="M195 481Q198 462 219 466L239 480Q225 490 198 486Z"
            fill="#674866"
            stroke="#48273f"
            strokeWidth="4"
          />
          <path d="M207 486Q207 478 211 476" fill="none" stroke="#47324c" strokeWidth="2" />
          {raised !== (right ? 'right' : 'left') && (
            <>
              <path
                d="M214 425L230 481Q233 494 255 488Q263 486 261 473L251 404Z"
                fill="#604462"
                stroke="#47253e"
                strokeWidth="4"
              />
              <path d="M236 475L243 487M250 477L251 489" stroke="#3b2540" strokeWidth="2.6" />
              <path d="M206 365Q196 418 225 434Q242 451 255 439L243 358Z" fill="#ffeadb" />
              <path d="M247 396Q255 419 255 439L250 433Z" fill="#d59385" />
            </>
          )}
        </g>
      ))}
      <g className={styles.chest}>
        <path
          d="M222 326L271 343L321 326L339 373Q313 339 310 382L271 426L231 380Q230 339 203 374Z"
          fill={`url(#${id}fur)`}
        />
        <path
          d="M232 354Q235 379 250 402Q230 385 232 354M310 354Q307 379 292 402Q312 385 310 354"
          fill="#efb6a2"
        />
        <path
          d="M214 291Q207 301 211 310L203 327Q217 340 271 333Q325 340 339 327L330 310Q335 300 328 291Z"
          fill={`url(#${id}scarf)`}
          stroke="#381c39"
          strokeWidth="4"
        />
        <path
          d="M211 310Q226 302 266 323Q224 308 211 313M330 310Q314 305 277 324Q309 313 330 314"
          fill="#291932"
        />
        <g className={styles.jewel}>
          <path
            d="M271 303L276 309V316L291 338L271 364L251 338L266 316V309Z"
            fill={`url(#${id}gold)`}
            stroke="#803c31"
            strokeWidth="2.8"
          />
          <path d="M271 318L288 338H279L271 350L262 338H254Z" fill="#ffda77" />
          <path d="M271 325L280 338L271 350L262 338Z" fill="#4a2748" />
          <path d="M271 315L274 324L283 338L277 335Z" fill="#fffbd7" />
        </g>
      </g>
    </>
  )
}

export function Wave() {
  return (
    <g className={styles.wave}>
      <path
        d="M229 376C216 413 157 390 149 345Q143 319 162 310Q180 302 188 330Q195 348 221 350"
        fill="#ffead6"
        stroke="#48273f"
        strokeWidth="4"
      />
      <path d="M149 343Q145 318 162 310Q181 304 188 334Q169 332 151 351Z" fill="#674563" />
      <path d="M160 313L165 325M172 310L177 320" stroke="#41253e" strokeWidth="3" />
    </g>
  )
}
