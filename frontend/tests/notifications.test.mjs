import test from 'node:test'
import assert from 'node:assert/strict'
import { progressEvents } from '../src/services/demo/rewards.ts'
import { emptyQueue, updateQueue } from '../src/features/notifications/queue.ts'
import { missionFor } from '../src/domain/course/missions.ts'
import { learningAwards } from '../src/domain/course/awards.ts'

function snapshot(completed, independent = 0) {
  const plan = { independent, retained: 0 }
  return { completed, plan, awards: learningAwards(completed, plan) }
}
const first = progressEvents(1, snapshot(0), snapshot(1, 1))
test('Первое решение без подсказки даёт два достижения и одну награду', () => {
  assert.deepEqual(
    first.map((e) => e.kind),
    ['achievement', 'achievement', 'reward'],
  )
  assert.equal(first[2].crystals, missionFor(1).crystals)
  assert.equal(new Set(first.map((e) => e.id)).size, 3)
})
test('Повтор не начисляет кристаллы, но может открыть достижение', () => {
  assert.deepEqual(progressEvents(1, snapshot(1, 1), snapshot(1, 1)), [])
  assert.deepEqual(progressEvents(1, snapshot(1), snapshot(1, 1)), [first[1]])
})
test('Повторное событие и запоздалое закрытие не меняют очередь', () => {
  const queued = first.reduce(updateQueue, emptyQueue)
  assert.deepEqual(queued.pending, first)
  assert.equal(updateQueue(queued, first[1]), queued)
  const close = { kind: 'dismiss', id: first[0].id }
  const next = updateQueue(queued, close)
  assert.equal(updateQueue(next, close), next)
  assert.equal(updateQueue(next, first[0]), next)
  assert.deepEqual(next.pending, first.slice(1))
})

test('Порядок наград и оформление иконок не влияют на выдачу', () => {
  const before = snapshot(1)
  const after = snapshot(1, 1)
  after.awards.reverse()
  for (const award of after.awards) award.icon = 'star'
  const events = progressEvents(1, before, after)
  assert.deepEqual(
    events.map((event) => event.id),
    ['python-ege:achievement:independent'],
  )
})
