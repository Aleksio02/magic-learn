import { useState } from 'react'
import { volume, saveVolume, type Channel } from '../../services/preferences'
import { playEffect, updateEffectsVolume } from '../../services/effects'
import styles from './MapPage.module.css'

export function AudioSettings({ onMusicVolume }: { onMusicVolume: (value: number) => void }) {
  const [levels, setLevels] = useState(() => ({
    music: volume('music'),
    effects: volume('effects'),
  }))
  function adjust(channel: Channel, value: number) {
    setLevels((previous) => ({ ...previous, [channel]: value }))
    saveVolume(channel, value)
    if (channel === 'music') onMusicVolume(value)
    else updateEffectsVolume()
  }
  return (
    <div className={styles.mixer}>
      {(['music', 'effects'] as const).map((channel) => {
        const title = channel === 'music' ? 'Музыка' : 'Звуковые эффекты'
        return (
          <label key={channel}>
            {title}
            <span>{levels[channel]}%</span>
            <input
              aria-label={title}
              aria-valuetext={levels[channel] + '%'}
              type="range"
              min="0"
              max="100"
              step="1"
              value={levels[channel]}
              onChange={(event) => adjust(channel, event.currentTarget.valueAsNumber)}
              onPointerUp={() => {
                if (channel === 'effects') playEffect('island')
              }}
              onKeyUp={(e) => {
                if (channel === 'effects' && e.key.startsWith('Arrow')) playEffect()
              }}
            />
          </label>
        )
      })}
    </div>
  )
}
