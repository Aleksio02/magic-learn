import { levelCount } from './regions.ts'
export const awards = [
  ['star', 'Первый шаг', 1],
  ['book', 'Ученик', 3],
  ['code', 'Практик', 5],
  ['trophy', 'Знаток', 10],
  ['flask', 'Алхимик', 20],
  ['crown', 'Мастер', levelCount],
] as const
