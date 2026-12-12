import { buildProgram, evaluateSector } from '../domain/rescue/program.ts'
import { sectors } from '../domain/rescue/sectors.ts'
import { executePython } from './practice'
import { completeLevel } from './progress.ts'

export async function deployRescue(
  code: string,
  sectorId: number,
  all: boolean,
  signal: AbortSignal,
) {
  const ids = all ? sectors.map((_, i) => i) : [sectorId]
  const outputs = await executePython(
    buildProgram(code),
    ids.map((id) => [id]),
    signal,
  )
  const results = outputs.map((output, index) => evaluateSector(output, ids[index]))
  const passed =
    all && results.length === sectors.length && results.every((result) => result.passed)
  if (passed) completeLevel(1)
  return {
    choice: results[ids.indexOf(sectorId)].selected,
    report: results.map((result) => result.report).join('\n'),
    passed,
  }
}
