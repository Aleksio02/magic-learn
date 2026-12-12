export interface Skill {
  id: string
  title: string
  goal: string
  chapter: string
  levels: number[]
  requires: string[]
}

export const constellations = [
  'Основы Python',
  'Управление',
  'Коллекции',
  'Данные',
  'Геометрия',
  'Кластеры',
]

// The order follows the learning path. Dependencies refer to stable skill IDs.
export const skills: Skill[] = [
  {
    id: 'variables',
    title: 'Переменные',
    goal: 'Сохранять промежуточный результат и обновлять его в программе.',
    chapter: 'basics',
    levels: [2, 3, 4],
    requires: [],
  },
  {
    id: 'numbers',
    title: 'Числа',
    goal: 'Выполнять арифметические операции и проверять делимость через остаток.',
    chapter: 'basics',
    levels: [3, 4, 9, 10],
    requires: ['variables'],
  },
  {
    id: 'functions',
    title: 'Функции',
    goal: 'Передавать аргументы в функцию и возвращать результат через return.',
    chapter: 'basics',
    levels: [1, 9, 15],
    requires: ['variables'],
  },
  {
    id: 'conditions',
    title: 'Условия',
    goal: 'Отбирать значения по одному или нескольким логическим условиям.',
    chapter: 'loops',
    levels: [3, 5, 7, 10, 14],
    requires: ['numbers'],
  },
  {
    id: 'loops',
    title: 'Циклы',
    goal: 'Обходить последовательность и накапливать результат для каждого элемента.',
    chapter: 'loops',
    levels: [1, 3, 4, 5, 6, 11, 15],
    requires: ['variables'],
  },
  {
    id: 'extremes',
    title: 'Минимум и максимум',
    goal: 'Выбирать наилучшее значение, учитывая отрицательные числа и равенство.',
    chapter: 'loops',
    levels: [1, 2, 4, 11, 12, 16],
    requires: ['conditions', 'loops'],
  },
  {
    id: 'lists',
    title: 'Списки',
    goal: 'Хранить последовательности значений и получать их элементы.',
    chapter: 'collections',
    levels: [2, 3, 4, 5, 6, 8],
    requires: ['variables'],
  },
  {
    id: 'index',
    title: 'Индексы',
    goal: 'Сравнивать соседние элементы без выхода за границы списка.',
    chapter: 'collections',
    levels: [4, 5],
    requires: ['loops', 'lists'],
  },
  {
    id: 'sets',
    title: 'Множества',
    goal: 'Удалять дубликаты и хранить уже посещённые точки.',
    chapter: 'collections',
    levels: [8, 18, 19],
    requires: ['lists'],
  },
  {
    id: 'files',
    title: 'Чтение файлов',
    goal: 'Открывать файл, пропускать заголовок и читать строки по очереди.',
    chapter: 'files',
    levels: [6, 13, 21, 25],
    requires: ['loops'],
  },
  {
    id: 'parse',
    title: 'Разбор строк',
    goal: 'Разделять строки на поля и преобразовывать десятичные координаты в числа.',
    chapter: 'files',
    levels: [6, 13, 21, 25],
    requires: ['files', 'numbers'],
  },
  {
    id: 'points',
    title: 'Координаты',
    goal: 'Представлять точки парами чисел и выбирать область по координатам.',
    chapter: 'distance',
    levels: [1, 6, 7, 9, 14],
    requires: ['lists'],
  },
  {
    id: 'distance',
    title: 'Расстояния',
    goal: 'Вычислять расстояние между точками и сравнивать его с радиусом.',
    chapter: 'distance',
    levels: [1, 9, 10, 11, 12, 15, 17, 24],
    requires: ['points', 'numbers'],
  },
  {
    id: 'pairs',
    title: 'Перебор пар',
    goal: 'Сравнивать каждую точку с другими, исключая саму точку.',
    chapter: 'distance',
    levels: [1, 11, 12, 15, 17],
    requires: ['distance', 'loops'],
  },
  {
    id: 'centers',
    title: 'Центроид',
    goal: 'Найти точку с минимальной суммой расстояний до остальных точек группы.',
    chapter: 'centers',
    levels: [16, 20, 22, 25],
    requires: ['pairs', 'extremes'],
  },
  {
    id: 'split',
    title: 'Разбиение',
    goal: 'Разделять точки по границе или порогу близости, отсеивать выбросы.',
    chapter: 'clusters',
    levels: [14, 17, 21, 23, 24],
    requires: ['distance', 'conditions'],
  },
  {
    id: 'groups',
    title: 'Связные группы',
    goal: 'Обходить цепочки соседей, чтобы собрать все точки каждого кластера.',
    chapter: 'clusters',
    levels: [18, 19, 20, 24],
    requires: ['split', 'sets'],
  },
  {
    id: 'exam',
    title: 'Задание №27',
    goal: 'Обработать оба файла, найти центры и вывести ответ в требуемом формате.',
    chapter: 'exam',
    levels: [22, 25],
    requires: ['parse', 'centers', 'groups'],
  },
]
