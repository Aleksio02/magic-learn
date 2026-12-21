import { useClient, useSession } from '../../bindings/learning'
import { Resource } from '../../features/learning/Resource'
import type { CourseCard } from '../../services/contracts/learning'
import { motionEnabled } from '../../services/preferences'
import type { CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import styles from './CoursesPage.module.css'

export default function CoursesPage() {
  return (
    <Resource load={useClient().courses}>
      {(courses) => <Catalog courses={courses} />}
    </Resource>
  )
}
function Catalog({ courses }: { courses: CourseCard[] }) {
  const session = useSession()
  const { setDemo } = useClient()
  const navigate = useNavigate()
  function toggleDemo() {
    const demo = session.mode !== 'demo'
    setDemo(demo)
    navigate('/map')
  }
  return (
    <main className={styles.page} data-motion={motionEnabled()}>
      <header className={styles.header}>
        <strong>
          <img src="/logo.svg" alt="" />
          Magic Learn
        </strong>
        <nav>
          <Link to="/profile">Профиль</Link>
          <Link to="/login">Ко входу</Link>
        </nav>
      </header>
      <section className={styles.catalog} aria-labelledby="courses-title">
        <h1 id="courses-title">Выбери свой путь</h1>
        {!courses.length && <p role="status">Курсы пока недоступны. Загляни позже.</p>}
        <div className={styles.divider} aria-hidden="true">
          ✦
        </div>
        <div className={styles.cards}>
          {courses.map((course) => {
            const completed = course.completed
            return (
              <article
                key={course.id}
                className={styles.card}
                data-course={course.id}
                data-open={!!course.destination}
                style={
                  {
                    '--accent': course.accent,
                    '--realm': `url('/realms/${course.id}.svg')`,
                  } as CSSProperties
                }
              >
                <div className={styles.art} aria-hidden="true">
                  <span>✦</span>
                  <img src={`/technologies/${course.id}.svg`} alt="" />
                </div>
                <h2>{course.name}</h2>
                <h3>{course.specialization}</h3>
                <p>{course.description}</p>
                {course.destination && course.total ? (
                  <>
                    <div className={styles.progress}>
                      <span>
                        {session.mode === 'demo' ? 'Демо · ' : ''}Доступно {course.published}{' '}
                        из {course.total}
                      </span>
                      <b>Пройдено {completed}</b>
                      <progress
                        value={completed}
                        max={course.total}
                        aria-label="Прогресс курса"
                      />
                    </div>
                    <Link data-tour="python" className={styles.start} to={course.destination}>
                      {completed === course.published
                        ? 'Повторить задания'
                        : completed
                          ? 'Продолжить курс'
                          : 'Начать курс'}{' '}
                      <span>→</span>
                    </Link>
                    <button type="button" className={styles.demoMode} onClick={toggleDemo}>
                      {session.mode === 'demo'
                        ? 'Вернуться к своему курсу'
                        : 'Открыть демо курса'}
                    </button>
                  </>
                ) : (
                  <div className={styles.soon}>
                    <svg
                      width="18"
                      height="20"
                      viewBox="0 0 18 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      aria-hidden="true"
                    >
                      <rect x="2" y="8" width="14" height="10" rx="3" />
                      <path d="M5 8V6a4 4 0 0 1 8 0v2M9 12v3" />
                    </svg>
                    В разработке
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>
    </main>
  )
}
