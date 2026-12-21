import { useEffect, useRef, useState } from 'react'
import { volume, saveVolume } from '../../services/preferences'
import styles from './AuthMusic.module.css'

export function AuthMusic() {
  const player = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const audio = player.current
    return () => audio?.pause()
  }, [])

  async function toggle() {
    const audio = player.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      return
    }
    setFailed(false)
    if (audio.error) audio.load()
    if (!volume('music')) saveVolume('music', 55)
    audio.volume = volume('music') / 100
    try {
      await audio.play()
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true)
    }
  }

  return (
    <div className={styles.music}>
      <audio
        ref={player}
        loop
        preload="none"
        src={import.meta.env.BASE_URL + 'audio/lumi-light.wav'}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setFailed(true)
          setPlaying(false)
        }}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Свет Люми · Приостановить музыку' : 'Музыка · Включить музыку'}
        title="Свет Люми"
      >
        <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
          {playing ? (
            <path d="M5 4h5v16H5zm9 0h5v16h-5z" />
          ) : (
            <path d="M9 5l12-3v14a3.7 3.2 0 1 1-2-2.85V8l-8 2v8a3.7 3.2 0 1 1-2-2.85Z" />
          )}
        </svg>
        <span>{playing ? 'Свет Люми' : 'Музыка'}</span>
      </button>
      {failed && <small role="alert">Музыка недоступна. Попробуйте ещё раз.</small>}
    </div>
  )
}
