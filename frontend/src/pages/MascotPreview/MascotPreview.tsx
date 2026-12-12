import { useState } from 'react'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import type { MascotState } from '../../shared/ui/Mascot/Face'
import styles from './MascotPreview.module.css'

const poses: Record<MascotState, string> = {
  idle: 'Ожидание',
  reading: 'Чтение',
  thinking: 'Размышление',
  happy: 'Радость',
  surprised: 'Удивление',
  sleeping: 'Сон',
  celebration: 'Победа',
}

export default function MascotPreview() {
  const [pose, setPose] = useState<MascotState>('idle')
  const [motion, setMotion] = useState(true)
  const [take, replay] = useState(0)
  return (
    <main className={styles.page}>
      <header>
        <h1>Лисёнок</h1>
        <code>{pose}</code>
      </header>
      <div className={styles.scene}>
        <Mascot key={take} state={pose} motion={motion} className={styles.friend} />
      </div>
      <div className={styles.buttons}>
        {(Object.keys(poses) as MascotState[]).map((state) => (
          <button
            key={state}
            aria-pressed={pose === state}
            onClick={() => {
              setPose(state)
              replay((n) => n + 1)
            }}
          >
            {poses[state]}
          </button>
        ))}
      </div>
      <label>
        <input
          type="checkbox"
          checked={motion}
          onChange={(event) => setMotion(event.target.checked)}
        />{' '}
        Анимация
      </label>
    </main>
  )
}
