import { progressEvents } from './rewards.ts'
import type { Task, Execution, Report, AttemptInfo } from '../contracts/learning.ts'
import type { Activity } from '../../domain/atlas/stats.ts'
import { canPlay } from '../../domain/course/access.ts'
import { exerciseFor, inputs, evaluateSolution } from '../../domain/course/exercises.ts'
import { missionFor } from '../../domain/course/missions.ts'
import { prompts } from '../../domain/course/review.ts'
import { score, sectors } from '../../domain/rescue/sectors.ts'
import { buildProgram, evaluateSector } from '../../domain/rescue/program.ts'
import { readProgress, completeLevel } from '../progress.ts'
import { learningSnapshot, successMessage } from '../learning.ts'
import { recordActivity } from '../atlas.ts'
import { tutorials } from '../onboarding.ts'
import { executePython, type CodeRunner } from '../practice.ts'

const rescueStarter = `def choose_site(sites, crews, radius):
    # sites: (x, y), crews: (x, y, people)
    # Пока диспетчер всегда выбирает первую площадку.
    return 0`
const starter = '# Список values уже задан\nprint(values)\n'
const rescueHint =
  'Перебери площадки через enumerate. Для каждой обнули счётчик и перебери экипажи. Если dx² + dy² ≤ radius², прибавь число людей. Обновляй лучший индекс только при строгом улучшении.'

export function describeTask(level: number, review: boolean): Task | null {
  const completed = readProgress()
  if (!canPlay(level, completed)) return null
  const base = { level, recall: review && level <= completed, prompt: prompts[level - 1] }
  if (level === 1)
    return {
      ...base,
      kind: 'rescue',
      title: missionFor(level).title,
      starter: rescueStarter,
      sectors: sectors.map((s) => ({ ...s, coverage: s.sites.map((_, i) => score(s, i)) })),
    }
  const exercise = exerciseFor(level)
  if (!exercise) return null
  return {
    ...base,
    kind: 'exercise',
    starter,
    title: exercise.title,
    instruction: exercise.instruction,
    example: 'values = [' + inputs[0].join(', ') + ']',
    answer: String(exercise.answer(inputs[0])),
  }
}

function log(
  source: number | string,
  kind: Activity['kind'],
  attempt: Partial<AttemptInfo>,
  detail?: string,
  code?: string,
  recall?: boolean,
) {
  recordActivity({
    source,
    kind,
    seconds: attempt.seconds ?? 0,
    recall,
    assisted: attempt.assisted,
    startedAt: recall ? attempt.startedAt : undefined,
    detail: detail?.slice(0, 500),
    code: code && code.length > 2048 ? code.slice(0, 2048) + '\n…' : code,
  })
}

export function createPractice(run: CodeRunner) {
  async function evaluate(
    { task, code, mode, sector = 0 }: Execution,
    signal: AbortSignal,
  ): Promise<Report> {
    if (task.kind === 'rescue') {
      const ids = mode === 'check' ? sectors.map((_, i) => i) : [sector]
      const output = await run(
        buildProgram(code),
        ids.map((id) => [id]),
        signal,
      )
      const results = output.map((line, i) => evaluateSector(line, ids[i]))
      return {
        choice: results[ids.indexOf(sector)].selected,
        text: results.map((r) => r.report).join('\n'),
        passed:
          mode === 'check' &&
          results.length === sectors.length &&
          results.every((r) => r.passed),
      }
    }
    if (mode === 'run') {
      const [output] = await run(code, [inputs[0]], signal)
      return { text: output || 'Программа завершилась без вывода.', passed: false }
    }
    const result = evaluateSolution(task.level, await run(code, inputs, signal))
    const text = result.tests
      .map(({ passed, expected, actual }, i) =>
        passed
          ? '✓ Тест ' + (i + 1) + ' пройден'
          : '× Тест ' +
            (i + 1) +
            ' · ожидалось ' +
            expected +
            ', получено ' +
            (actual || 'пусто'),
      )
      .join('\n')
    return { text, passed: result.passed }
  }
  return {
    async hint(task: Task, attempt: AttemptInfo, signal: AbortSignal) {
      signal.throwIfAborted()
      if (!canPlay(task.level, readProgress())) throw new Error('Уровень закрыт.')
      log(
        task.level,
        'hint',
        { ...attempt, assisted: true },
        undefined,
        undefined,
        task.recall,
      )
      return task.kind === 'rescue' ? rescueHint : exerciseFor(task.level).hint
    },
    async execute(request: Execution, signal: AbortSignal) {
      signal.throwIfAborted()
      const { task, attempt, mode, code } = request
      const { level, recall } = task
      const current = describeTask(level, recall)
      if (!current || current.kind !== task.kind || current.recall !== recall)
        throw new Error('Обнови страницу задания.')
      let result: Report
      try {
        result = await evaluate(request, signal)
      } catch (error) {
        if (!signal.aborted)
          log(
            level,
            'error',
            attempt,
            error instanceof Error ? error.message : undefined,
            code,
            recall,
          )
        throw error
      }
      signal.throwIfAborted()
      // Сравниваем состояние до и после записи попытки, чтобы выдавать только новые награды.
      const before = result.passed ? learningSnapshot() : null
      if (result.passed) completeLevel(level)
      log(
        level,
        mode === 'run' ? 'run' : result.passed ? 'passed' : 'failed',
        attempt,
        mode === 'check' || task.kind === 'rescue' ? result.text : undefined,
        mode === 'check' ? code : undefined,
        recall,
      )
      if (before) {
        const after = learningSnapshot()
        const message = successMessage(level, before, after)
        result.events = progressEvents(level, before, after)
        result.text = message + '\n' + result.text
      }
      return result
    },
    async example(chapter: string, code: string, seconds: number, signal: AbortSignal) {
      try {
        const [output] = await run(code, [[]], signal)
        signal.throwIfAborted()
        log(chapter, 'example', { seconds })
        return output
      } catch (error) {
        if (!signal.aborted)
          log(
            chapter,
            'error',
            { seconds },
            error instanceof Error ? error.message : undefined,
          )
        throw error
      }
    },
    async introduction(code: string, signal: AbortSignal) {
      const [output] = await run(code, [[]], signal)
      signal.throwIfAborted()
      const passed = output.trim() === 'Привет, Magic Learn!'
      if (passed) tutorials.earnSpark()
      return { passed, output }
    },
  }
}

export const localPractice = createPractice(executePython)
