import { evaluateSolution, inputs } from '../domain/course/exercises.ts'
import { executePython } from './practice'
import { completeLevel } from './progress.ts'

export async function submitExercise(level: number, code: string, signal: AbortSignal) {
  const outputs = await executePython(code, inputs, signal)
  const result = evaluateSolution(level, outputs)
  if (result.passed) completeLevel(level)
  return result
}
