export const coordinates = [
  [1, 3],
  [5, 4],
  [9, 3],
  [13, 5],
  [17, 4],
]
export const starPositions = coordinates.map(([x, y]) => [86 + x * 40, 225 - y * 20])
