import type { AtlasView } from '../contracts/learning.ts'
import { missionIndex } from './models.ts'
import { canPlay } from '../../domain/course/access.ts'
import { readProgress } from '../progress.ts'
import { planReviews } from '../../domain/course/review.ts'
import { skills } from '../../domain/atlas/skills.ts'
import { summarize } from '../../domain/atlas/stats.ts'
import { chapters } from '../../domain/course/chapters.ts'
import { readActivity, exampleHistory } from '../atlas.ts'
export function atlas(example: boolean, now = Date.now()): AtlasView {
  const completed = readProgress()
  const events = example ? exampleHistory(now) : readActivity()
  const lessons = chapters.map(({ id, title, unlockAfter }) => ({
    id,
    title,
    unlockAfter,
    unlocked: completed >= unlockAfter,
  }))
  const summaries = skills.map((skill) => {
    const chapter = lessons.find((item) => item.id === skill.chapter)!
    return summarize(
      skill,
      events,
      chapter.unlocked || skill.levels.some((id) => canPlay(id, completed)),
      now,
    )
  })
  const guidance = skills.map((skill, index) => {
    const stats = summaries[index]
    const chapter = lessons.find((item) => item.id === skill.chapter)!
    const unlocked = chapter.unlocked
    const recent = stats.history[0]
    const practice = skill.levels.filter((level) => canPlay(level, completed))
    const due = planReviews(stats.history, completed, now).ready[0]
    const next = due?.level ?? practice.find((level) => level > completed) ?? practice[0]
    const advice =
      !practice.length && unlocked
        ? 'Теория уже доступна. Для практики с этой темой пока нет открытых уровней.'
        : stats.status === 6
          ? 'Пора проверить навык ещё раз. Попробуй решить задачу без подсказки.'
          : recent?.kind === 'failed' || recent?.kind === 'error'
            ? 'Загляни в историю и разберись, где возникла ошибка.'
            : !unlocked
              ? 'Теория откроется после уровня ' +
                chapter.unlockAfter +
                '. Пока можно повторить смежные темы.'
              : !stats.independent
                ? 'Попробуй решить задание без подсказки.'
                : 'Попробуй применить навык в другой задаче.'

    return { advice, next }
  })
  return {
    hasActivity: events.length > 0,
    now,
    skills,
    stats: summaries,
    mastered: summaries.filter((s) => s.score >= 80).length,
    chapters: lessons,
    missions: missionIndex(completed),
    guidance,
  }
}
