import { recordPractice } from './activity.ts'

export type CodeRunner = (
  code: string,
  inputs: number[][],
  signal: AbortSignal,
) => Promise<string[]>

// Загружаем интерпретатор по требованию, чтобы не замедлять вход и открытие карты.
export const executePython: CodeRunner = async (code, inputs, signal) => {
  const runtime = await import('../infrastructure/python/executePython')
  signal.throwIfAborted()
  recordPractice()
  return runtime.executePython(code, inputs, signal)
}
