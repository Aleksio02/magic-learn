import { usePreferences } from '../../bindings/preferences'
import { useClient, useSession } from '../../bindings/learning'
import { Resource } from '../../features/learning/Resource'
import type { Dashboard } from '../../services/contracts/learning'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import { saveMotion } from '../../services/preferences'
import { useMapMusic } from './music/useMapMusic'
import { themes } from './music/score'
import { MissionCard } from './MissionCard'
import { Weather } from './Weather'
import { IslandPalette } from '../../widgets/LevelNode/IslandPalette'
import { MapAtmosphere } from './MapAtmosphere'
import { Link, useNavigate } from 'react-router-dom'
import { regions, levels } from '../../domain/course/regions'
import { useState, useRef, useEffect, type CSSProperties } from 'react'
import { Icon } from '../../shared/ui/Icon'
import { MapTools } from './MapTools'
import { MapFooter } from './MapFooter'
import { sections, type Section } from './mapData'
import { IslandTrack } from './IslandTrack'
import { useMapPan } from './useMapPan'
import styles from './MapPage.module.css'

function refreshAt(data: Dashboard) {
  return data.refreshAt
}
export default function MapPage() {
  return (
    <Resource load={useClient().dashboard} refreshAt={refreshAt}>
      {(learning) => <MapScene learning={learning} />}
    </Resource>
  )
}
function MapScene({ learning }: { learning: Dashboard }) {
  const session = useSession()
  const navigate = useNavigate()
  const client = useClient()
  const {
    completed,
    currentLevel,
    reward,
    missions,
    published: availableLevels,
    finished,
  } = learning
  const review = learning.plan.ready[0]
  const [selected, setSelected] = useState<number | null>(null)
  const [region, setRegion] = useState(levels[currentLevel - 1].region)
  const visibleLevels = levels.filter((level) => level.region === region)
  const { sound, failed, toggle, adjustVolume } = useMapMusic(region)
  const [destination, setDestination] = useState<number | null>(null)
  const page = useRef<HTMLElement>(null)
  const [section, setSection] = useState<Section | null>(null)
  const { motion, economy } = usePreferences()
  const { viewport, recenter } = useMapPan(currentLevel, reward, motion)
  useEffect(() => {
    client.acknowledgeReward(reward)
  }, [client, reward])

  useEffect(() => {
    if (!destination) return
    const timer = window.setTimeout(() => navigate(missions[destination].path), 1280)
    return () => window.clearTimeout(timer)
  }, [destination, navigate, missions])

  const animate = motion && !matchMedia('(prefers-reduced-motion: reduce)').matches

  function enter(level: number) {
    setSelected(null)
    if (destination || !missions[level]?.playable) return
    if (!animate) return navigate(missions[level].path)
    const island = viewport.current?.querySelector('[data-level="' + level + '"]')
    const fox = page.current?.querySelector('[data-mascot]')?.getBoundingClientRect()
    if (!island || !fox || !page.current) return navigate(missions[level].path)
    island.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
    const { x, y } = island.getBoundingClientRect()
    const frame = viewport.current!.getBoundingClientRect()
    const style = page.current.style
    style.setProperty('--focus', x - frame.x + 'px ' + (y - frame.y) + 'px')
    style.setProperty('--x', x + 'px')
    style.setProperty('--y', y + 'px')
    style.setProperty('--jump-x', x - fox.x - fox.width / 2 + 'px')
    style.setProperty('--jump-y', y - fox.y - fox.height / 2 + 'px')
    setDestination(level)
  }

  function updateRegion() {
    const track = viewport.current
    if (!track) return
    const center = (track.scrollLeft + track.clientWidth / 2) / track.scrollWidth
    const index = Math.floor(center * regions.length)
    setRegion(Math.max(0, Math.min(regions.length - 1, index)))
  }

  function visit(index: number) {
    const track = viewport.current
    if (!track) return
    track.scrollTo({
      left: ((index + 0.5) * track.scrollWidth) / regions.length - track.clientWidth / 2,
      behavior: animate ? 'smooth' : 'instant',
    })
  }

  function pan(direction: number) {
    const track = viewport.current
    if (!track) return
    const width = track.scrollWidth / regions.length
    if (Math.round(width) <= track.clientWidth) {
      visit(Math.max(0, Math.min(regions.length - 1, region + direction)))
      return
    }
    track.scrollBy({
      left: direction * track.clientWidth * 0.75,
      behavior: animate ? 'smooth' : 'instant',
    })
  }
  return (
    <main
      ref={page}
      style={{ '--magic': regions[region].color } as CSSProperties}
      data-travel={!!destination}
      data-arrived={reward === completed && reward > 0}
      className={styles.page}
      data-motion={motion}
      aria-label="Карта уровней"
    >
      <h1 className={styles.pageTitle}>Карта уровней</h1>
      <IslandPalette />
      <aside data-tour="rail" className={styles.rail}>
        <img src="/logo.svg" alt="Magic Learn" />
        <button
          className={styles.active}
          title="К текущему острову"
          aria-label="К текущему острову"
          onClick={recenter}
        >
          <Icon name="home" />
        </button>
        <Link data-tour="atlas" to="/atlas" title="Атлас знаний" aria-label="Атлас знаний">
          <Icon name="atlas" />
        </Link>
        <Link
          data-tour="book"
          to="/grimoire"
          title="Гримуар Python"
          aria-label="Гримуар Python"
        >
          <Icon name="book" />
        </Link>
        {(['chart', 'trophy', 'settings'] as const).map((name) => (
          <button
            key={name}
            title={sections[name]}
            aria-label={sections[name]}
            onClick={() => setSection(name)}
          >
            <Icon name={name} />
          </button>
        ))}
        <Link to="/login" aria-label="Вернуться ко входу" title="Вернуться ко входу">
          <Icon name="exit" />
        </Link>
      </aside>
      <section className={styles.world}>
        <MapAtmosphere region={region} />
        <Weather region={region} enabled={animate && !destination && !economy} />
        <header className={styles.header}>
          <div className={styles.guide}>
            <Mascot
              interactive
              className={styles.fox}
              motion={motion}
              state={destination ? 'happy' : selected ? 'thinking' : 'idle'}
            />
            <button
              onClick={() => {
                if (review) {
                  setSection('chart')
                  return
                }
                recenter()
                setSelected(currentLevel)
              }}
            >
              {session.mode === 'demo' ? 'Демо · ' : ''}
              {review
                ? 'Время практики'
                : finished
                  ? 'Пройдено ' + availableLevels + ' из ' + availableLevels
                  : 'Продолжим путь?'}
              <strong>
                {review ? 'Повторить' : finished ? 'Повторить' : 'Уровень'}{' '}
                {review?.level ?? currentLevel} →
              </strong>
            </button>
          </div>
          <button
            data-map-music=""
            disabled={!window.AudioContext}
            className={styles.sound}
            aria-label="Музыка карты"
            title={
              failed
                ? 'Не удалось включить музыку. Повторить'
                : (sound ? 'Выключить' : 'Включить') + ' музыку · ' + themes[region].title
            }
            aria-pressed={sound}
            onClick={toggle}
          >
            ♫
          </button>
          <button
            className={styles.fire}
            title="Прогресс в этой локации"
            aria-label={
              'Пройдено в локации ' +
              visibleLevels.filter((l) => missions[l.id].status === 'completed').length +
              ' из ' +
              visibleLevels.length +
              '. Открыть статистику'
            }
            onClick={() => setSection('chart')}
          >
            <Icon name="fire" />
            {visibleLevels.map((level) => (
              <i key={level.id} data-lit={missions[level.id].status === 'completed'} />
            ))}
          </button>
          <button
            data-tour="profile"
            className={styles.profile}
            aria-label="Профиль"
            onClick={() => navigate('/profile')}
          >
            <Icon name="user" />
          </button>
        </header>
        <div
          className={styles.viewport}
          ref={viewport}
          onScroll={updateRegion}
          tabIndex={0}
          role="region"
          aria-label="Карта островов"
        >
          <IslandTrack
            missions={missions}
            currentLevel={currentLevel}
            reward={reward}
            destination={destination}
            onSelect={setSelected}
          />
        </div>
        <MapFooter
          total={learning.total}
          awards={learning.awards}
          completed={completed}
          region={region}
          visit={visit}
          pan={pan}
          setSection={setSection}
        />
      </section>
      {selected && (
        <MissionCard
          level={selected}
          mission={missions[selected]}
          close={() => setSelected(null)}
          start={() => enter(selected)}
        />
      )}
      {destination && (
        <div className={styles.portal} aria-hidden="true">
          <div className={styles.seal}>
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} style={{ rotate: i * 30 + 'deg' }}>
                ✦
              </span>
            ))}
          </div>
        </div>
      )}
      {section && (
        <MapTools
          learning={learning}
          section={section}

          motion={motion}
          onMusicVolume={adjustVolume}
          close={() => setSection(null)}
          onMotion={saveMotion}
        />
      )}
    </main>
  )
}
