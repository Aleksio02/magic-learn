import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { usePreferences } from '../../bindings/preferences'
import { preferences, type Channel, type Preferences } from '../../services/preferences'
import { playEffect } from '../../services/effects'
import styles from './SettingsPage.module.css'

import { categories, type Category } from './categories'
export function Glyph({ name }: { name: Category }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={categories[name].path} />
    </svg>
  )
}
export function Row({
  title,
  detail,
  children,
}: {
  title: string
  detail?: string
  children: ReactNode
}) {
  return (
    <div className={styles.row}>
      <div>
        <strong>{title}</strong>
        {detail && <p>{detail}</p>}
      </div>
      {children}
    </div>
  )
}
type Flag = Exclude<keyof Preferences, Channel | 'scale'>
export function Toggle({
  title,
  detail,
  setting,
}: {
  title: string
  detail: string
  setting: Flag
}) {
  const checked = usePreferences()[setting]
  return (
    <Row title={title} detail={detail}>
      <button
        className={styles.toggle}
        role="switch"
        aria-label={title}
        aria-checked={checked}
        onClick={() =>
          preferences.update(
            setting === 'sound' && !checked && !preferences.getSnapshot().music
              ? { sound: true, music: 55 }
              : { [setting]: !checked },
          )
        }
      >
        <i />
      </button>
    </Row>
  )
}

function Slider({ channel }: { channel: Channel }) {
  const level = usePreferences()[channel]
  const music = channel === 'music'
  const title = music ? 'Музыка' : 'Звуковые эффекты'
  return (
    <label className={styles.slider}>
      <strong>{title}</strong>
      <span>{level}%</span>
      <input
        type="range"
        min="0"
        max="100"
        aria-label={title}
        aria-valuetext={level + '%'}
        style={{ '--level': level + '%' } as CSSProperties}
        value={level}
        onChange={(event) => {
          const value = event.currentTarget.valueAsNumber
          preferences.update(
            music ? { music: value, ...(!value ? { sound: false } : {}) } : { effects: value },
          )
        }}
        onPointerUp={() => {
          if (!music) playEffect('island')
        }}
        onKeyUp={() => {
          if (!music) playEffect('island')
        }}
      />
    </label>
  )
}
export function Sound() {
  const audio = useRef<HTMLAudioElement>(null)
  const { music } = usePreferences()
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const player = audio.current!
    player.volume = music / 100
    if (!music) player.pause()
  }, [music])
  useEffect(() => {
    const player = audio.current!
    return () => player.pause()
  }, [])
  return (
    <>
      <Toggle
        setting="sound"
        title="Музыка на карте"
        detail="Начинает играть при первом действии на карте."
      />
      <Slider channel="music" />
      <Slider channel="effects" />
      <div className={styles.sample}>
        <audio
          preload="none"
          ref={audio}
          src="/audio/lumi-light.wav"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <button
          disabled={!music}
          aria-label={playing ? 'Остановить пример' : 'Послушать пример'}
          onClick={async () => {
            const player = audio.current!
            if (!player.paused) {
              player.pause()
              return
            }
            setFailed(false)
            try {
              await player.play()
            } catch (e) {
              if (!(e instanceof DOMException && e.name === 'AbortError')) setFailed(true)
            }
          }}
        >
          {playing ? 'Ⅱ' : '▶'}
        </button>
        <div>
          <strong>Мелодия Люми</strong>
          <p>
            {failed
              ? 'Не удалось включить музыку'
              : !music
                ? 'Увеличьте громкость'
                : playing
                  ? 'Играет пример'
                  : 'Послушать пример'}
          </p>
        </div>
        <div className={styles.wave} data-playing={playing} aria-hidden="true">
          {[8, 14, 24, 16, 30, 40, 22, 12, 25, 17, 33, 26, 10, 16, 8].map((height, i) => (
            <i key={i} style={{ height, animationDelay: -i * 0.18 + 's' }} />
          ))}
        </div>
      </div>
    </>
  )
}
