import type { AtlasView } from '../../services/contracts/learning'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type Skill } from '../../domain/atlas/skills'
import { actions, statuses, type Summary } from '../../domain/atlas/stats'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import styles from './Atlas.module.css'

function date(at: number) {
  return new Date(at).toLocaleString('ru', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function duration(seconds: number) {
  return seconds >= 60
    ? Math.floor(seconds / 60) + ' мин ' + (seconds % 60) + ' с'
    : seconds + ' с'
}

function Chart({ stats, now }: { stats: Summary; now: number }) {
  const [range, setRange] = useState(30)
  const start =
    range === 0 ? Math.min(stats.points[0]?.at ?? now, now - 86400000) : now - range * 86400000
  const before = stats.points.filter((p) => p.at < start).at(-1)?.score ?? 0
  const dots = stats.points
    .filter((p) => p.at >= start)
    .map((p) => [
      Math.max(0, Math.min(300, ((p.at - start) / (now - start)) * 300)),
      100 - p.score,
    ])
  const line =
    'M0 ' + (100 - before) + dots.map(([x, y]) => ' H' + x + ' V' + y).join('') + ' H300'
  return (
    <div className={styles.chart}>
      <div>
        <strong>Динамика</strong>
        <select
          aria-label="Период графика"
          value={range}
          onChange={(e) => setRange(+e.target.value)}
        >
          <option value="7">Неделя</option>
          <option value="30">30 дней</option>
          <option value="0">Всё время</option>
        </select>
      </div>
      {stats.points.length ? (
        <>
          <svg
            viewBox="-5 -8 314 119"
            role="img"
            aria-label={'Изменение с ' + before + ' до ' + stats.score + '%'}
          >
            <defs>
              <linearGradient id="growth" x2="0" y2="1">
                <stop stopColor="#ffba72" stopOpacity=".4" />
                <stop offset="1" stopColor="#ffba72" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 0H300M0 50H300M0 100H300" stroke="#76609d" strokeDasharray="3 5" />
            <path d={line + ' V100 H0 Z'} fill="url(#growth)" />
            <path d={line} fill="none" stroke="#ffd28a" strokeWidth="2" />
            {dots.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={3} fill="#fff1ba" />
            ))}
          </svg>
          <div>
            <small>{date(start).split(' г.')[0]}</small>
            <small>Сегодня · {stats.score}%</small>
          </div>
        </>
      ) : (
        <p>График появится после занятия.</p>
      )}
    </div>
  )
}

interface Props {
  skill: Skill
  stats: Summary
  now: number
  view: AtlasView
  demo: boolean
  motion: boolean
  pick: (id: string) => void
  close: () => void
}
export function SkillPanel({ skill, stats, now, view, demo, motion, pick, close }: Props) {
  const [tab, setTab] = useState(0)
  const { skills, missions, chapters } = view
  function location(source: string | number) {
    return typeof source === 'number'
      ? 'Уровень ' + source + ' · ' + missions[source].title
      : 'Гримуар · ' + chapters.find((c) => c.id === source)?.title
  }
  const chapter = chapters.find((item) => item.id === skill.chapter)!
  const unlocked = chapter.unlocked
  const recent = stats.history[0]
  const { next, advice } = view.guidance[skills.findIndex((s) => s.id === skill.id)]
  const theory = '/grimoire?chapter=' + chapter.id
  return (
    <aside className={styles.panel} aria-label="Карточка навыка">
      <button className={styles.close} aria-label="Закрыть карточку" onClick={close}>
        ×
      </button>
      <div className={styles.summary}>
        <div
          className={styles.ring}
          style={{ background: 'conic-gradient(#ffce78 ' + stats.score + '%,#59427b 0)' }}
        >
          <b>{stats.score}%</b>
        </div>
        <div>
          <small>
            {demo ? 'Демо · ' : ''}
            {statuses[stats.status]}
          </small>
          <h2>{skill.title}</h2>
        </div>
      </div>
      <p>{skill.goal}</p>
      <div className={styles.tabs}>
        {['Обзор', 'История', 'Материалы'].map((name, i) => (
          <button key={i} aria-pressed={tab === i} onClick={() => setTab(i)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <>
          <div className={styles.advice}>
            <Mascot
              className={styles.fox}
              motion={motion}
              state={
                stats.status === 5
                  ? 'happy'
                  : stats.status === 6 || recent?.kind === 'failed'
                    ? 'thinking'
                    : 'idle'
              }
            />
            <span>{advice}</span>
          </div>
          <dl>
            {[
              ['Начало занятий', stats.history.at(-1) ? date(stats.history.at(-1)!.at) : '—'],
              ['Последнее занятие', recent ? date(recent.at) : 'Ещё не было'],
              [
                'Практика',
                stats.lastUse
                  ? location(stats.lastUse.source) + ' · ' + date(stats.lastUse.at)
                  : '—',
              ],
              ['Активное время ≈', duration(stats.seconds)],
              ['Решено уровней', stats.solved + ' из ' + skill.levels.length],
              ['Без подсказки', stats.independent],
              ['Проверок', stats.checks],
              ['Открыто подсказок', stats.hints],
              ['С первой проверки', stats.firstTry === null ? '—' : stats.firstTry + '%'],
              ['Повторение', stats.reviewAt ? date(stats.reviewAt) : '—'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Chart stats={stats} now={now} />
          <details>
            <summary>Как считается прогресс?</summary>
            <p>
              Это оценка по связанным заданиям. Изучение главы даёт 10%, практика — 20%,
              решение — 40%. Один уровень без открытия подсказки в этой сессии даёт 60%, два
              разных — 80%. Ещё одно решение без подсказки через 3 дня после освоения даёт
              100%.
            </p>
            <p>
              Снимки кода сохраняются для последних 500 событий. Время считается между
              действиями до запуска, проверки или подсказки, с паузой после минуты бездействия.
              Занятие может относиться к нескольким навыкам. После решения без подсказки
              повтори задачу по памяти через 3 дня, после исправления ошибки — через день.
              После успешного повторения интервал составит 14 дней.
            </p>
          </details>
        </>
      )}
      {tab === 1 && (
        <div className={styles.history}>
          {!recent && (
            <p>
              Здесь появятся запуски, проверки и отметки в гримуаре. У старых прохождений нет
              дат.
            </p>
          )}
          {stats.history.map((event, i) => (
            <details key={i}>
              <summary>
                <small>
                  {date(event.at)} · {duration(event.seconds)}
                </small>
                <strong>
                  {actions[event.kind]}
                  {event.kind === 'passed' &&
                    (event.assisted ? ' с подсказкой' : ' без подсказки')}
                </strong>
                {location(event.source)}
              </summary>
              <p>
                Прогресс после занятия · {stats.points[stats.points.length - 1 - i].score}%
              </p>
              {event.detail && <pre>{event.detail}</pre>}
              {event.code && (
                <>
                  <strong>Отправленный код</strong>
                  <pre>{event.code}</pre>
                </>
              )}
              {typeof event.source === 'number' && !missions[event.source]?.playable ? (
                <small>Уровень пока закрыт</small>
              ) : (
                <Link
                  to={
                    typeof event.source === 'number'
                      ? '/task/' + event.source
                      : '/grimoire?chapter=' + event.source
                  }
                >
                  К занятию →
                </Link>
              )}
            </details>
          ))}
        </div>
      )}
      {tab === 2 && (
        <>
          <h3>Гримуар</h3>
          {unlocked ? (
            <Link to={theory}>{chapter.title} →</Link>
          ) : (
            <p>
              Глава «{chapter.title}» откроется после уровня {chapter.unlockAfter}.
            </p>
          )}
          {!!skill.requires.length && (
            <>
              <h3>Что повторить</h3>
              {skill.requires.map((id) => (
                <button className={styles.chip} key={id} onClick={() => pick(id)}>
                  {skills.find((s) => s.id === id)?.title} →
                </button>
              ))}
            </>
          )}
          <h3>Где применяется</h3>
          {skill.levels.map((level) => (
            <div className={styles.level} key={level}>
              {level}. {missions[level].title}
              {missions[level]?.playable ? (
                <Link to={missions[level].path}>
                  {missions[level].status === 'completed' ? 'Повторить' : 'Начать'} →
                </Link>
              ) : (
                <small>{!missions[level].published ? 'В разработке' : 'Закрыто'}</small>
              )}
            </div>
          ))}
        </>
      )}
      <div className={styles.cta}>
        {next ? (
          <Link to={missions[next].path}>Практика · Уровень {next} →</Link>
        ) : unlocked ? (
          <Link to={theory}>Открыть гримуар →</Link>
        ) : (
          <Link to="/map">На карту →</Link>
        )}
      </div>
    </aside>
  )
}
