export type Point = [number, number]
export type Crew = [number, number, number]
export interface Sector {
  name: string
  sites: Point[]
  crews: Crew[]
  radius: number
}

export const sectors: Sector[] = [
  {
    name: 'Туманная долина',
    sites: [
      [3, 4],
      [9, 6],
      [15, 3],
    ],
    crews: [
      [2, 3, 2],
      [4, 4, 1],
      [3, 6, 2],
      [8, 5, 6],
      [10, 7, 5],
      [14, 2, 4],
      [16, 5, 3],
    ],
    radius: 3,
  },
  {
    name: 'Северный перевал',
    sites: [
      [4, 5],
      [13, 5],
      [9, 2],
    ],
    crews: [
      [1, 5, 7],
      [4, 6, 2],
      [13, 4, 5],
      [15, 6, 3],
      [8, 1, 1],
    ],
    radius: 3,
  },
  {
    name: 'Двойной сигнал',
    sites: [
      [13, 6],
      [4, 4],
      [8, 7],
    ],
    crews: [
      [12, 6, 4],
      [14, 7, 3],
      [4, 5, 7],
      [8, 8, 2],
    ],
    radius: 2,
  },
  {
    name: 'Дальняя гряда',
    sites: [
      [2, 2],
      [8, 7],
      [15, 5],
    ],
    crews: [
      [1, 2, 3],
      [7, 6, 5],
      [14, 4, 8],
      [17, 5, 4],
    ],
    radius: 2,
  },
]
export function inRange([x, y]: Point, [cx, cy]: Crew, radius: number) {
  return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2
}
export function score(sector: Sector, index: number) {
  return sector.crews.reduce(
    (sum, crew) => sum + (inRange(sector.sites[index], crew, sector.radius) ? crew[2] : 0),
    0,
  )
}
export function bestSite(sector: Sector) {
  const scores = sector.sites.map((_, index) => score(sector, index))
  return scores.indexOf(Math.max(...scores))
}
