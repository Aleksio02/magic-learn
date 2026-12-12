import { availableLevels } from './access.ts'
import { levelCount } from './regions.ts'

interface CourseInfo {
  id: string
  name: string
  specialization: string
  description: string
  accent: string
}

type Course = CourseInfo &
  (
    | { destination: string; total: number; published: number }
    | { destination?: never; total?: never; published?: never }
  )

export const pythonCourse = {
  id: 'python-ege',
  name: 'Python',
  specialization: 'Маг созвездий',
  description: 'Подготовка к заданию №27 ЕГЭ по информатике',
  accent: '#ffd384',
  destination: '/map',
  total: levelCount,
  published: availableLevels,
} satisfies Course

export const courses: Course[] = [
  pythonCourse,
  {
    id: 'javascript',
    name: 'JavaScript',
    specialization: 'Повелитель молний',
    description: 'Интерактивные сайты, события и управление элементами страницы',
    accent: '#ffe278',
  },
  {
    id: 'sql',
    name: 'SQL',
    specialization: 'Хранитель архивов',
    description: 'Базы данных, поиск записей и объединение таблиц',
    accent: '#efa4ff',
  },
  {
    id: 'java',
    name: 'Java',
    specialization: 'Алхимик огня',
    description: 'Классы, объекты и создание серверных приложений',
    accent: '#ffa784',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    specialization: 'Мастер рун',
    description: 'Типы и интерфейсы для поиска ошибок в веб-приложениях',
    accent: '#85d6ff',
  },
  {
    id: 'csharp',
    name: 'C#',
    specialization: 'Творец миров',
    description: 'Игровая логика, движение персонажей и события в Unity',
    accent: '#cdaaff',
  },
]
