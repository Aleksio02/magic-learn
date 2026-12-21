import type { Plan } from './review.ts'

export function learningAwards(completed: number, plan: Plan) {
  const definitions = [
    ['first-step', 'star', 'Первый шаг', 'Пройти первый уровень', completed, 1],
    ['three-levels', 'book', 'Ученик', 'Пройти три разных уровня', completed, 3],
    ['five-levels', 'code', 'Практик', 'Пройти пять разных уровней', completed, 5],
    [
      'independent',
      'trophy',
      'Своими силами',
      'Решить задачу без подсказки',
      plan.independent,
      1,
    ],
    [
      'expert',
      'flask',
      'Эксперт',
      'Решить три разные задачи без подсказок',
      plan.independent,
      3,
    ],
    [
      'recall',
      'crown',
      'По памяти',
      'В срок или позже повторить задачу без подсказки',
      plan.retained,
      1,
    ],
  ] as const
  return definitions.map(([id, icon, title, goal, count, target]) => ({
    id,
    icon,
    title,
    goal,
    count: Math.min(count, target),
    target,
    earned: count >= target,
  }))
}

type Awards = ReturnType<typeof learningAwards>

// Перестановка карточек и смена значка не должны повторно выдавать достижение.
export function newlyEarned(before: Awards, after: Awards) {
  const earnedIds = new Set(before.filter((award) => award.earned).map((award) => award.id))
  return after.filter((award) => award.earned && !earnedIds.has(award.id))
}
