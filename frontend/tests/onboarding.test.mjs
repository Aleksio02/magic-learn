import test from 'node:test'
import assert from 'node:assert/strict'
import { createTutorials } from '../src/services/onboarding.ts'
import { tours, tourFor } from '../src/features/onboarding/steps.ts'
function storage() {
  const data = new Map()
  return {
    get: (key) => data.get(key) ?? null,
    set: (k, v) => data.set(k, v),
    remove: (k) => data.delete(k),
  }
}
test('Знакомство продолжается после перезагрузки и открывает подсказки разделов', () => {
  const store = storage(),
    guide = createTutorials(store)
  assert.equal(guide.step('intro'), '')
  assert.equal(guide.step('atlas'), null)
  guide.save('intro', 'spell')
  guide.saveDraft('print(123)')
  assert.equal(createTutorials(store).draft(), 'print(123)')
  assert.equal(createTutorials(store).step('intro'), 'spell')
  guide.finish('intro')
  assert.equal(guide.step('atlas'), '')
  guide.finish('atlas')
  assert.equal(guide.step('atlas'), null)
  assert.equal(guide.step('book'), '')
})
test('Пропуск, повтор и сохранение награды', () => {
  const guide = createTutorials(storage())
  guide.finish('intro')
  assert.equal(guide.step('rescue'), '')
  guide.setHints(false)
  assert.equal(guide.step('rescue'), null)
  guide.setHints(true)
  assert.equal(guide.step('rescue'), '')
  guide.earnSpark()
  guide.finish('rescue')
  guide.restart()
  assert.equal(guide.step('intro'), '')
  assert.equal(guide.hasSpark(), true)
  guide.finish('intro')
  assert.equal(guide.step('rescue'), '')
})
test('Для разных редакторов предусмотрены свои шаги с устойчивыми идентификаторами', () => {
  assert.equal(tourFor('/task/1'), 'rescue')
  assert.equal(tourFor('/task/4'), 'editor')
  assert.equal(tourFor('/login'), undefined)
  for (const steps of Object.values(tours))
    assert.equal(new Set(steps.map((step) => step.id)).size, steps.length)
})
