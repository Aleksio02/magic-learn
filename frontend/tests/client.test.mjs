import { catalogScenario } from '../src/services/demo/scenarios.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import fixture from '../docs/learning-example.json' with { type: 'json' }
import { readActivity } from '../src/services/atlas.ts'
import { bestSite } from '../src/domain/rescue/sectors.ts'
import { localClient } from '../src/services/demo/client.ts'
import { createPractice } from '../src/services/demo/practice.ts'
import { startAccount } from '../src/services/workspace.ts'
import { completeLevel } from '../src/services/progress.ts'
const signal = new AbortController().signal
const client = {
  ...localClient,
  ...createPractice(async (code, inputs) =>
    inputs.map((values) => String(code === 'print(max(values))' ? Math.max(...values) : 0)),
  ),
}

test('Радар открывает второе задание только после проверки всех секторов', async () => {
  startAccount()
  assert.equal(await client.task(2, false, signal), null)
  const first = await client.task(1, false, signal)
  const radar = createPractice(async (_, inputs) =>
    inputs.map(([id]) => 'RESCUE_SITE=' + bestSite(first.sectors[id])),
  )
  const result = await radar.execute(
    {
      task: first,
      mode: 'check',
      sector: 0,
      code: 'demo',
      attempt: { seconds: 2, startedAt: Date.now(), assisted: false },
    },
    signal,
  )
  assert.equal(result.passed, true)
  assert.equal((await client.dashboard(signal)).currentLevel, 2)
  client.leaveAccount()
})

test('Смена режима и отмена запроса не выдают награду', async () => {
  client.setDemo(true)
  try {
    const task = await client.task(4, false, signal)
    const controller = new AbortController()
    const cancelled = createPractice(async (_, inputs) => {
      controller.abort()
      return inputs.map((values) =>
        String(Math.max(...values.slice(1).map((v, i) => v + values[i]))),
      )
    })
    const before = readActivity()
    await assert.rejects(
      cancelled.execute(
        {
          task,
          mode: 'check',
          code: 'demo',
          attempt: { seconds: 5, startedAt: Date.now(), assisted: false },
        },
        controller.signal,
      ),
      { name: 'AbortError' },
    )
    assert.equal((await client.dashboard(signal)).completed, 3)
    assert.deepEqual(readActivity(), before)
    await assert.rejects(client.courses(controller.signal), { name: 'AbortError' })
    assert.equal(await client.task(5, false, signal), null)
  } finally {
    client.setDemo(false)
  }
})

test('Пример API совпадает с моделями экрана. Повторная проверка не удваивает награду', async () => {
  completeLevel(1)
  const session = await client.session(signal)
  const dashboard = await client.dashboard(signal)
  const task = await client.task(2, false, signal)
  const attempt = { seconds: 4, assisted: false, startedAt: Date.now() }
  const request = { task, attempt, mode: 'check', code: 'print(max(values))' }
  const run = await client.execute({ ...request, mode: 'run' }, signal)
  const failed = await client.execute({ ...request, code: 'print(0)' }, signal)
  assert.equal((await client.dashboard(signal)).completed, 1)
  assert.equal('hint' in task, false)
  const hint = await client.hint(task, attempt, signal)
  const passed = await client.execute(
    { ...request, attempt: { ...attempt, assisted: true } },
    signal,
  )
  const sample = { session, dashboard, task, run, failed, hint, passed }
  assert.deepEqual(JSON.parse(JSON.stringify(sample)), fixture)
  const state = await client.dashboard(signal)
  assert.equal(state.completed, 2)
  assert.equal(state.currentLevel, 3)
  assert.equal(state.reward, 2)
  assert.deepEqual((await client.profile(signal)).dashboard, state)
  assert.equal((await client.task(2, true, signal)).recall, true)
  client.acknowledgeReward(2)
  await client.execute(request, signal)
  const repeated = await client.dashboard(signal)
  assert.equal(repeated.reward, 0)
  assert.equal(repeated.crystals, state.crystals)
  assert.deepEqual(
    readActivity()
      .slice(0, 4)
      .map((e) => e.kind),
    ['run', 'failed', 'hint', 'passed'],
  )
})

test('Подмена каталога поддерживает пустой список, повтор и отмену задержки', async () => {
  assert.equal(catalogScenario(client), client)
  assert.deepEqual(await catalogScenario(client, 'empty').courses(signal), [])
  const retry = catalogScenario(client, 'retry')
  const mount = new AbortController()
  const discarded = retry.courses(mount.signal)
  mount.abort()
  await assert.rejects(discarded, { name: 'AbortError' })
  await assert.rejects(retry.courses(signal), /Catalog unavailable/)
  assert.deepEqual(await retry.courses(signal), await client.courses(signal))
  const controller = new AbortController()
  const slow = catalogScenario(client, 'slow').courses(controller.signal)
  controller.abort()
  await assert.rejects(slow, { name: 'AbortError' })
})
