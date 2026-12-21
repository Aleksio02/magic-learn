import test from 'node:test'
import assert from 'node:assert/strict'
import { skills } from '../src/domain/atlas/skills.ts'
import { summarize, statuses } from '../src/domain/atlas/stats.ts'
import { chapters } from '../src/domain/course/chapters.ts'
import { levels } from '../src/domain/course/regions.ts'
import { exampleHistory, readActivity } from '../src/services/atlas.ts'

const loops = skills.find((s) => s.id === 'loops')
const day = 86400000
const event = (source, time, kind = 'passed', assisted = false) => ({
  source,
  at: time * day,
  kind,
  assisted,
  seconds: 10,
})
test('Каждый уровень и глава связаны с навыками, дерево не содержит циклов', () => {
  const seen = new Set()
  for (const skill of skills) {
    assert.ok(!seen.has(skill.id))
    assert.ok(skill.requires.every((parent) => seen.has(parent)))
    assert.ok(chapters.some((chapter) => chapter.id === skill.chapter))
    assert.ok(skill.levels.every((id) => levels.some((l) => l.id === id)))
    seen.add(skill.id)
  }
  for (const level of levels) assert.ok(skills.some((s) => s.levels.includes(level.id)))
  for (const chapter of chapters) assert.ok(skills.some((s) => s.chapter === chapter.id))
})
test('Чужие задания не влияют на навык, подсказки и повтор не дают освоение', () => {
  const events = [
    event(3, 1, 'failed'),
    event(3, 2, 'hint'),
    event(3, 3, 'passed', true),
    event(2, 4),
  ]
  const stats = summarize(loops, events, true, 6 * day)
  assert.equal(stats.checks, 2)
  assert.equal(stats.hints, 1)
  assert.equal(stats.seconds, 30)
  assert.equal(stats.firstTry, 0)
  assert.equal(stats.independent, 0)
  assert.equal(stats.score, 40)
  assert.equal(stats.lastUse.source, 3)
  assert.equal(summarize(loops, [event(3, 1), event(3, 9)], true, 10 * day).score, 60)
})
test('Закрепление требует двух разных задач и отложенного повторения', () => {
  const work = [event(4, 5), event(3, 1)]
  assert.equal(summarize(loops, work, true, 6 * day).score, 80)
  assert.equal(summarize(loops, work, true, 9 * day).status, statuses.indexOf('Повторить'))
  const result = summarize(loops, [...work, { ...event(4, 9), recall: true }], true, 10 * day)
  assert.equal(result.score, 100)
  // The earlier exercise is still due even after the second was recalled.
  assert.equal(result.reviewAt, 4 * day)
  assert.equal(result.status, statuses.indexOf('Повторить'))
  assert.equal(result.history[0].at, 9 * day)
})
test('Демонстрация не меняет статистику гостя', () => {
  const before = readActivity()
  assert.ok(summarize(loops, exampleHistory(50 * day), true, 50 * day).history.length)
  assert.deepEqual(readActivity(), before)
})
