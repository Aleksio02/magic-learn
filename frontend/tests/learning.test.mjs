import test from 'node:test'
import assert from 'node:assert/strict'
import {
  availableLevels,
  canPlay,
  currentLevelFor,
  levelStatus,
} from '../src/domain/course/access.ts'
import { levels, regions } from '../src/domain/course/regions.ts'
import { exercises, evaluateSolution } from '../src/domain/course/exercises.ts'
import { earnedCrystals, missionFor } from '../src/domain/course/missions.ts'
import { bestSite, sectors } from '../src/domain/rescue/sectors.ts'
import { evaluateSector } from '../src/domain/rescue/program.ts'
import { createGuestProgress } from '../src/services/progress.ts'
import { browserStore } from '../src/infrastructure/storage.ts'
import { recentWeek } from '../src/services/activity.ts'
import { grimoire } from '../src/services/grimoire.ts'

test('Каждый остров соответствует заданию, включая анонсы', () => {
  assert.equal(levels.length, 25)
  assert.equal(regions.length, 6)
  assert.equal(exercises.length + 1, availableLevels)
  levels.forEach(({ id }, index) => {
    assert.equal(id, index + 1)
    assert.ok(missionFor(id).title)
    assert.equal(earnedCrystals(id) - earnedCrystals(id - 1), missionFor(id).crystals)
  })
})

test('Одинаковые ограничения для карты и прямой ссылки', () => {
  for (const level of [0, -1, 1.5, NaN, 5, 26]) assert.equal(canPlay(level, 3), false)
  assert.equal(levelStatus(2, 3), 'completed')
  assert.equal(levelStatus(4, 3), 'current')
  assert.equal(levelStatus(5, 3), 'locked')
  assert.equal(currentLevelFor(5), 5)
  assert.equal(canPlay(6, 5), false)
})

test('Гость может пройти первый уровень с нуля, пропуск и повтор не дают награду', () => {
  const store = browserStore(() => {
    throw Error('Storage disabled')
  })
  const progress = createGuestProgress(store, store, 0)
  progress.completeLevel(2)
  assert.equal(progress.readProgress(), 0)
  progress.completeLevel(1)
  assert.equal(progress.pendingReward(), 1)
  progress.clearReward()
  progress.completeLevel(1)
  assert.equal(progress.pendingReward(), 0)
  assert.equal(progress.readProgress(), 1)
  store.set('map.completed', '999')
  assert.equal(progress.readProgress(), 0)
})

test('Сохраняются существующие ключи и стартовые три уровня демоверсии', () => {
  const store = browserStore(() => {
    throw Error()
  })
  const progress = createGuestProgress(store, store, 3)
  assert.equal(progress.readProgress(), 3)
  store.set('map.completed', '4')
  progress.completeLevel(5)
  progress.completeLevel(6)
  assert.equal(store.get('map.completed'), '5')
})

test('Проверка Python требует все ответы, в том числе для отрицательных чисел', () => {
  const correct = ['8', '-3', '0', '11', '3']
  assert.ok(evaluateSolution(2, correct).passed)
  assert.equal(evaluateSolution(2, correct.slice(1)).passed, false)
  assert.equal(evaluateSolution(2, ['8', '0', '0', '11', '3']).passed, false)
})

test('Радар проверяет все сектора и отклоняет неверный индекс', () => {
  sectors.forEach((sector, id) => {
    const choice = bestSite(sector)
    assert.ok(evaluateSector('log\\nRESCUE_SITE=' + choice, id).passed)
    assert.throws(() => evaluateSector('RESCUE_SITE=999', id))
    assert.throws(() => evaluateSector('RESCUE_SITE=', id))
  })
})

test('Неделя занятий проходит через границу года', () => {
  const days = recentWeek(new Date(2026, 0, 2))
  assert.equal(days[0].date.getFullYear(), 2025)
  assert.equal(days[0].date.getDate(), 27)
  assert.equal(days[6].date.getDate(), 2)
})

test('Избранное и отметка об изучении независимы и сохраняются при повторной загрузке', async () => {
  const [chapter] = await grimoire.load()
  await grimoire.setMark(chapter.id, 'favorite', true)
  await grimoire.setMark(chapter.id, 'studied', true)
  await grimoire.setMark(chapter.id, 'studied', false)
  const [updated] = await grimoire.load()
  assert.equal(updated.favorite, true)
  assert.equal(updated.studied, false)
  assert.ok(recentWeek().at(-1).active)
})

test('У разных курсов свои прогресс и награды', () => {
  const store = browserStore(() => {
    throw Error()
  })
  const python = createGuestProgress(store, store, 3)
  const java = createGuestProgress(store, store, 0, { id: 'java', published: 1 })
  java.completeLevel(1)
  java.completeLevel(2)
  assert.equal(java.readProgress(), 1)
  assert.equal(python.readProgress(), 3)
  assert.equal(python.pendingReward(), 0)
})
