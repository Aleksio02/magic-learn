export type Citadel = 'aqueduct' | 'clock' | 'library' | 'gateway' | 'palace'

interface Region {
  title: string
  color: string
  note: number
  islands: [number | Citadel, number][]
}

export const regions: Region[] = [
  {
    title: 'Долина пробуждения',
    color: '#ffce80',
    note: 293.66,
    islands: [
      [1, 150],
      [6, 197],
      [4, 140],
      [9, 118],
    ],
  },
  {
    title: 'Зачарованный лес',
    color: '#8affcb',
    note: 349.23,
    islands: [
      [11, 160],
      [15, 120],
      [12, 198],
      [18, 139],
    ],
  },
  {
    title: 'Кристальные пещеры',
    color: '#85eaff',
    note: 440,
    islands: [
      [5, 191],
      [8, 131],
      [10, 173],
      [19, 120],
    ],
  },
  {
    title: 'Небесная обсерватория',
    color: '#ffe3a3',
    note: 392,
    islands: [
      [2, 125],
      [3, 195],
      [13, 141],
      [20, 174],
    ],
  },
  {
    title: 'Архипелаг созвездий',
    color: '#ffb2ee',
    note: 329.63,
    islands: [
      [16, 177],
      [17, 123],
      [14, 194],
      [21, 119],
    ],
  },
  {
    title: 'Цитадель знаний',
    color: '#ffc194',
    note: 523.25,
    islands: [
      ['aqueduct', 173],
      ['clock', 215],
      ['library', 159],
      ['gateway', 196],
      ['palace', 149],
    ],
  },
]

const positions = regions.flatMap(({ islands }, region) =>
  islands.map(([image, y], slot) => ({
    region,
    count: islands.length,
    image,
    x: region + (slot + 0.5) / islands.length,
    y,
  })),
)

export const levels = positions.map((position, index) => ({
  ...position,
  id: index + 1,
}))
export const levelCount = levels.length
