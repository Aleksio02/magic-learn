import { motionEnabled } from '../../services/preferences'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { courseProgress } from '../../services/progress'
import { courses } from '../../domain/course/catalog'
import styles from './CoursesPage.module.css'

export default function CoursesPage() {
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
        <div className={styles.divider} aria-hidden="true">
          ✦
        </div>
        <div className={styles.cards}>
          {courses.map((course) => {
            const completed = course.destination ? courseProgress(course) : 0
            return (
              <article
                key={course.id}
                className={styles.card}
                data-course={course.id}
                data-open={!!course.destination}
                style={{ '--accent': course.accent } as CSSProperties}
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
                      <span>Пройдено уровней</span>
                      <b>
                        {completed} / {course.total}
                      </b>
                      <progress
                        value={completed}
                        max={course.total}
                        aria-label="Прогресс курса"
                      />
                    </div>
                    <Link data-tour="python" className={styles.start} to={course.destination}>
                      {completed ? 'Продолжить курс' : 'Начать курс'} <span>→</span>
                    </Link>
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
