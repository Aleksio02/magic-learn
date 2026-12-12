import { recordPractice } from './activity.ts'

export type CodeRunner = (
  code: string,
  inputs: number[][],
  signal: AbortSignal,
) => Promise<string[]>

// Load the MicroPython runtime only after the learner requests a run.
export const executePython: CodeRunner = async (code, inputs, signal) => {
  const runtime = await import('../infrastructure/python/executePython')
  signal.throwIfAborted()
  recordPractice()
  return runtime.executePython(code, inputs, signal)
}
