import { bestSite, score, sectors } from './sectors.ts'
const missionData = sectors.map(({ sites, crews, radius }) => [sites, crews, radius])
const marker = 'RESCUE_SITE='

export function buildProgram(code: string) {
  return (
    code +
    `\n\nsites, crews, radius = ${JSON.stringify(missionData)}[values[0]]
answer = choose_site(sites, crews, radius)
if type(answer) is not int or not 0 <= answer < len(sites):
    raise ValueError("Верните целый индекс площадки из списка sites")
print("\\n${marker}" + str(answer))`
  )
}
export function evaluateSector(output: string, id: number) {
  const mission = sectors[id]
  const position = output.lastIndexOf(marker)
  const raw = output.slice(position + marker.length).trim()
  const selected = Number(raw)
  if (position < 0 || !raw || !Number.isInteger(selected) || !mission.sites[selected])
    throw new Error('Площадка не найдена.')

  const optimal = bestSite(mission)
  const label = selected === optimal ? '✓' : '×'
  const log = output.slice(0, position).trim()
  const report = [
    log,
    `${label} ${mission.name}: площадка ${selected}, на связи ${score(mission, selected)} чел. из возможных ${score(mission, optimal)}.`,
    selected !== optimal && score(mission, selected) === score(mission, optimal)
      ? 'При равенстве выберите меньший индекс.'
      : '',
  ]
    .filter(Boolean)
    .join('\n')

  return { selected, report, passed: selected === optimal }
}
