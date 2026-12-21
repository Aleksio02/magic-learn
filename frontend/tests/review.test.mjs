import test from 'node:test'
import assert from 'node:assert/strict'
import { planReviews, reviewState, taskPath } from '../src/domain/course/review.ts'
import { learningAwards } from '../src/domain/course/awards.ts'

const day = 86400000
function check(source, when, extra = {}) {
  return {
    kind: 'passed',
    source,
    at: when * day,
    seconds: 60,
    assisted: false,
    recall: false,
    ...extra,
  }
}
test('Проверка старого кода и раннее повторение не переносят дату', () => {
  const first = check(1, 1)
  const events = [check(1, 5), first, check(1, 2, { recall: true })]
  const item = reviewState(1, events, 6 * day)
  assert.equal(item.due, 4 * day)
  assert.equal(item.retained, false)
  assert.equal(item.ready, true)
  assert.equal(reviewState(1, events, 4 * day - 1).ready, false)
})
test('Подсказка не мешает проходить дальше, но нужна самостоятельная попытка', () => {
  const history = [check(1, 1, { assisted: true }), check(1, 2)]
  const plan = planReviews(history, 1, 3 * day)
  assert.equal(plan.ready[0].reason, 'guided')
  assert.equal(plan.independent, 0)
  const fresh = check(1, 4, { recall: true })
  const item = reviewState(1, [...history, fresh], 4 * day)
  assert.equal(item.independent, true)
  assert.equal(item.due, 7 * day)
  assert.equal(item.retained, false)
})
test('Успех в срок закрепляет задачу. Ошибка возвращает её на практику без потери наград', () => {
  const events = [check(1, 1), check(1, 4, { recall: true })]
  assert.equal(reviewState(1, events, 5 * day).due, 18 * day)
  events.push(check(1, 19, { kind: 'failed', recall: true }))
  const plan = planReviews(events, 1, 20 * day)
  assert.equal(plan.ready[0].reason, 'repair')
  assert.equal(plan.retained, 1)
  assert.equal(learningAwards(1, plan).find((a) => a.icon === 'crown').earned, true)
  events.push(check(1, 20, { recall: true }))
  assert.equal(reviewState(1, events, 20 * day).due, 21 * day)
})
test('В план попадают только доступные задания. Режим повторения требует пройденного уровня', () => {
  const history = [
    check(2, 2, { kind: 'failed' }),
    check(1, 1),
    check(5, 1),
    check(8, 1),
    check('loops', 1, { kind: 'example' }),
  ]
  const plan = planReviews(history, 1, 7 * day)
  assert.deepEqual(
    plan.ready.map((i) => i.level),
    [2, 1],
  )
  assert.equal(taskPath(2, 1), '/task/2')
  assert.equal(taskPath(1, 1), '/task/1?review=1')
  assert.equal(learningAwards(1, plan).filter((a) => a.earned).length, 2)
})

test('Открытая до срока вкладка не засчитывается как отложенная практика', () => {
  const history = [check(1, 1), check(1, 6, { recall: true, startedAt: day * 2 })]
  const plan = planReviews(history, 3, 7 * day)
  assert.equal(plan.retained, 0)
  assert.deepEqual(
    plan.unassessed.map((i) => i.level),
    [2, 3],
  )
  assert.equal(plan.ready[0].due, day * 4)
})
test('Сохранённый код не подтверждает навык после освоения', () => {
  const history = [check(1, 1), check(1, 5, { recall: true, assisted: true }), check(1, 6)]
  assert.equal(reviewState(1, history, 8 * day).reason, 'guided')
  assert.equal(reviewState(1, history, 8 * day).retained, false)
})
