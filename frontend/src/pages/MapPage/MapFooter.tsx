import type { CSSProperties } from 'react'
import { regions } from '../../domain/course/regions'
import type { Dashboard as Learning } from '../../services/contracts/learning'
import { Icon } from '../../shared/ui/Icon'
import type { Section } from './mapData'
import styles from './MapPage.module.css'

interface FooterProps {
  awards: Learning['awards']
  completed: number
  total: number
  region: number
  visit: (index: number) => void
  pan: (direction: number) => void
  setSection: (section: Section) => void
}
export function MapFooter({
  awards,
  total: levelCount,
  completed,
  region,
  visit,
  pan,
  setSection,
}: FooterProps) {
  const percent = Math.round((completed / levelCount) * 100)
  return (
    <footer className={styles.footer}>
      <button className={styles.awards} onClick={() => setSection('trophy')}>
        <strong>✦ Достижения</strong>
        <span className={styles.badges}>
          {awards.map(({ id, icon: name, title: label, earned }) => (
            <span key={id} data-lit={earned}>
              <Icon name={name} />
              {label}
            </span>
          ))}
        </span>
      </button>
      <button className={styles.stats} onClick={() => setSection('chart')}>
        <span
          className={styles.ring}
          style={{
            background: 'conic-gradient(#ffca78 ' + percent + '%, #494066 0)',
          }}
        >
          <b>{percent}%</b>
        </span>
        <span>
          <strong>Прогресс</strong>
          {completed} из {levelCount} уровней
        </span>
      </button>
      <nav data-tour="regions" className={styles.regions} aria-label="Регионы">
        <strong aria-live="polite">{regions[region].title}</strong>
        <div>
          {regions.map(({ title }, i) => (
            <button
              key={title}
              data-effect="portal"
              aria-label={title}
              title={title}
              aria-current={region === i}
              onClick={() => visit(i)}
            />
          ))}
        </div>
        {[-1, 1].map((direction) => {
          const next = regions[region + direction]
          if (!next) return null
          return (
            <button
              key={direction}
              data-effect="portal"
              className={styles.gate}
              data-side={direction}
              style={{ '--portal-color': next.color } as CSSProperties}
              title={next.title}
              aria-label={'Портал в локацию «' + next.title + '»'}
              onClick={() => visit(region + direction)}
            >
              {direction === 1 ? '›' : '‹'}
            </button>
          )
        })}
      </nav>
      <div className={styles.navigation}>
        <button onClick={() => pan(-1)} aria-label="Предыдущие острова">
          ←
        </button>
        <button onClick={() => pan(1)} aria-label="Следующие острова">
          →
        </button>
      </div>
    </footer>
  )
}
