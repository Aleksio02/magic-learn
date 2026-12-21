import assert from 'node:assert/strict'
import test from 'node:test'
import { createDrafts, drafts, draftsExpire } from '../src/services/drafts.ts'
import { startAccount, leaveAccount } from '../src/services/workspace.ts'

function storage() {
  const data = new Map()
  return {
    get: (key) => data.get(key) ?? null,
    set: (key, value) => data.set(key, value),
    remove: (key) => data.delete(key),
  }
}

test('Старое решение и подсказка остаются доступны после сброса и повторного открытия', () => {
  const store = storage()
  store.set('draft.python-ege.level.1.1', 'print(42)')
  store.set('draft.python-ege.level.1.assisted', '1')
  const open = () => createDrafts(store).open('level', 1, 'start')
  const first = open()
  const { code, assisted, startedAt } = first.load()
  assert.equal(code, 'print(42)')
  assert.equal(assisted, true)
  const undo = { code, assisted, startedAt }
  first.commit({ code: 'start', assisted: false, startedAt: startedAt + 1, undo })
  const restored = open().load()
  assert.deepEqual(restored.undo, undo)
  assert.equal(restored.assisted, false)
  open().commit({ ...restored.undo, undo: null })
  assert.deepEqual(open().load(), { ...undo, undo: null })
})

test('По памяти сохраняет отдельную попытку, подсказку и время начала', () => {
  const repo = createDrafts(storage())
  const review = () => repo.open('level', 2, 'start', 'python-ege', 1, true)
  const main = repo.open('level', 2, 'start')
  main.save('main')
  const attempt = { code: '', assisted: true, startedAt: 123, undo: null }
  review().commit(attempt)
  assert.deepEqual(review().load(), attempt)
  review().commit({ ...attempt, code: 'start', assisted: false })
  assert.equal(review().saved(), false)
  assert.equal(main.read(), 'main')
  assert.equal(repo.latest('level'), '2')
})

test('Две вкладки не перезаписывают другую версию при обычной записи', () => {
  const repo = createDrafts(storage())
  const open = () => repo.open('chapter', 'loops', 'starter')
  const a = open(),
    b = open()
  a.save('A')
  assert.equal(b.changed(), true)
  assert.equal(b.save('B'), false)
  assert.equal(open().read(), 'A')
  assert.equal(b.commit({ ...b.load(), code: 'B' }, true), true)
  assert.equal(a.reload().code, 'B')
  assert.equal(a.changed(), false)
})

test('Постоянный идентификатор возвращает только решения своего аккаунта', () => {
  const open = () => drafts.open('level', 3, 'start')
  startAccount('student-A')
  assert.equal(draftsExpire(), false)
  open().save('my draft')
  leaveAccount()
  assert.equal(open().read(), 'start')
  startAccount('student-B')
  assert.equal(open().read(), 'start')
  startAccount('student-A')
  assert.equal(open().read(), 'my draft')
  startAccount()
  assert.equal(draftsExpire(), true)
  assert.equal(open().read(), 'start')
  leaveAccount()
})
