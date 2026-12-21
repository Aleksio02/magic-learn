import { Link } from 'react-router-dom'
import type { Dashboard } from '../../services/contracts/learning'
import { reviewDate } from '../../domain/course/review'
import styles from './ReviewPlan.module.css'

const reasons = {
  fresh: 'Код снова работает. Попробуй воспроизвести его без открытого решения.',
  guided: 'В прошлый раз помогла подсказка. Вспомни первый шаг и попробуй без неё.',
  repair: 'Последняя попытка с ошибкой. Проверь один пример вручную и сравни с программой.',
  recall: 'Пришло время вспомнить решение без готового кода.',
}

export function ReviewPlan({
  plan,
  missions,
  heading: Heading = 'h2',
}: {
  heading?: 'h2' | 'h3'
  plan: Dashboard['plan']
  missions: Dashboard['missions']
}) {
  const { ready, upcoming, unassessed } = plan
  return (
    <section className={styles.plan} aria-label="План повторения">
      <Heading className={styles.title}>✦ Практика с Люми</Heading>
      <div className={styles.metrics}>
        <span>
          Без подсказки <b>{plan.independent}</b>
        </span>
        <span>
          Закреплено <b>{plan.retained}</b>
        </span>
      </div>
      {ready.length > 0 ? (
        <>
          <strong>Сейчас можно повторить · {ready.length}</strong>
          {ready.map(({ level, reason }) => (
            <div key={level} className={styles.entry}>
              <b>
                {level}. {missions[level].title}
              </b>
              <p>{reasons[reason]}</p>
              <Link to={missions[level].path}>
                {missions[level].status === 'completed'
                  ? 'Решить по памяти'
                  : 'Вернуться к задаче'}{' '}
                →
              </Link>
            </div>
          ))}
        </>
      ) : (
        <p>
          {upcoming.length
            ? 'Сейчас нет заданий на повторение. Можно двигаться дальше.'
            : 'Реши задачу без подсказки, и здесь появится дата повторения.'}
        </p>
      )}
      {unassessed.length > 0 && (
        <details>
          <summary>Самопроверка · {unassessed.length}</summary>
          <p>
            У этих уровней нет истории проверок. Если хочешь узнать, что помнишь, начни с
            чистого шаблона.
          </p>
          <div className={styles.schedule}>
            {unassessed.map(({ level }) => (
              <Link key={level} to={missions[level].path}>
                {level}. {missions[level].title} →
              </Link>
            ))}
          </div>
        </details>
      )}
      {upcoming.length > 0 && (
        <div className={styles.schedule}>
          <strong>Дальше по плану</strong>
          {upcoming.map((item) => (
            <Link key={item.level} to={missions[item.level].path}>
              <span>
                {item.level}. {missions[item.level].title}
              </span>
              <time dateTime={new Date(item.due!).toISOString()}>{reviewDate(item.due!)}</time>
            </Link>
          ))}
        </div>
      )}
      <details>
        <summary>Как работает повторение</summary>
        <p>
          После самостоятельного решения вернись через 3 дня, после исправления ошибки — через
          день. Если в срок или позже решишь задачу по памяти без подсказки, она получит
          отметку «Закреплено». Следующая встреча с ней через 14 дней.
        </p>
        <p>
          Можно повторить раньше — дата не сдвинется. Пропуск дня не отнимает награды. В режиме
          «По памяти» незавершённая попытка хранится отдельно до успешной проверки.
        </p>
      </details>
    </section>
  )
}
