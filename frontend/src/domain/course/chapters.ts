export interface Chapter {
  id: string
  title: string
  topic: string
  unlockAfter: number
  theory: string
  note: string
  example: string
  challenge: string
  illustration: number
}

export const chapters: Chapter[] = [
  {
    id: 'basics',
    title: 'Основы Python',
    topic: 'Переменные и числа',
    unlockAfter: 0,
    illustration: 5,
    theory:
      'В каждом кристалле хранится энергия. Чтобы вычислить общий запас, дай имена двум величинам — числу кристаллов и энергии одного кристалла.',
    note: 'Знак = связывает имя со значением. Оператор * умножает числа, а print() выводит результат.',
    example: `crystals = 4
energy = 15

total = crystals * energy
print(total)`,
    challenge: 'Замени 4 на 7. Сколько энергии теперь в запасе?',
  },
  {
    id: 'loops',
    title: 'Условия и циклы',
    topic: 'Сумма по условию',
    unlockAfter: 0,
    illustration: 9,
    theory:
      'Цикл for перебирает значения по очереди. Условие if пропускает в портал только чётные числа. Их сумму мы накапливаем в переменной total.',
    note: 'Остаток от деления чётного числа на 2 равен нулю. Отступы показывают, какие строки относятся к циклу и условию.',
    example: `values = [2, 5, 6, 9]
total = 0

for value in values:
    if value % 2 == 0:
        total += value

print(total)`,
    challenge: 'Измени условие так, чтобы получить сумму нечётных чисел.',
  },
  {
    id: 'collections',
    title: 'Списки и множества',
    topic: 'Перебор с индексами',
    unlockAfter: 0,
    illustration: 8,
    theory:
      'Список хранит порядок и повторения. Функция enumerate() выдаёт индекс и значение каждого элемента. Первый индекс равен нулю.',
    note: 'Множество set хранит только уникальные значения. Сравни длину исходного списка и множества с помощью len().',
    example: `signals = [8, 3, 8, 5]

for i, value in enumerate(signals):
    print(i, value)

unique = set(signals)
print(len(signals), len(unique))`,
    challenge: 'Добавь ещё одну восьмёрку. Как изменятся две длины?',
  },
  {
    id: 'files',
    title: 'Работа с файлами',
    topic: 'Чтение координат',
    unlockAfter: 0,
    illustration: 15,
    theory:
      'В файле с координатами каждая строка задаёт одну точку. При чтении через with open("points.txt") as file можно перебирать строки циклом for line in file. Здесь строки уже помещены в список.',
    note: 'replace() заменяет десятичную запятую точкой. split() делит строку по пробелам, а map(float, …) преобразует части в числа.',
    example: `lines = ["1,5  2", "3  4,2"]
points = []

for line in lines:
    row = line.replace(",", ".")
    x, y = map(float, row.split())
    points.append((x, y))

print(points)`,
    challenge: 'Добавь строку с координатами −2,5 и 7. Используй обычный знак минуса.',
  },
  {
    id: 'distance',
    title: 'Координаты и расстояния',
    topic: 'Расстояние между точками',
    unlockAfter: 0,
    illustration: 20,
    theory:
      'Разности координат двух точек образуют катеты прямоугольного треугольника. По теореме Пифагора квадрат расстояния равен dx² + dy².',
    note: 'Для проверки попадания в круг достаточно сравнить квадраты расстояния и радиуса. Знак <= включает границу круга.',
    example: `a = (1, 2)
b = (4, 6)
radius = 5

dx = b[0] - a[0]
dy = b[1] - a[1]
distance2 = dx**2 + dy**2

print(distance2 ** 0.5)
print(distance2 <= radius**2)`,
    challenge: 'Уменьши радиус до 4 и проверь, останется ли точка в круге.',
  },
  {
    id: 'clusters',
    title: 'Кластеризация',
    topic: 'Связные группы точек',
    unlockAfter: 4,
    illustration: 19,
    theory:
      'Соедини точки, расстояние между которыми не больше порога. Кластер состоит из всех точек, доступных по цепочке таких связей. Крайние точки могут быть далеко друг от друга.',
    note: 'В примере точки лежат на одной прямой. После сортировки разрыв больше порога начинает новую группу. На плоскости одной сортировки по x недостаточно.',
    example: `xs = [8, 3, 1, 9, 2]
limit = 1
groups = []

for x in sorted(xs):
    if not groups or x - groups[-1][-1] > limit:
        groups.append([])
    groups[-1].append(x)

print(groups)`,
    challenge: 'Добавь 4 и 6. При каком целом пороге все точки свяжутся?',
  },
  {
    id: 'centers',
    title: 'Центры кластеров',
    topic: 'Минимум суммы расстояний',
    unlockAfter: 4,
    illustration: 13,
    theory:
      'Пусть центр нужно выбрать среди точек самого кластера. Для каждой точки сложи расстояния до всех остальных. Точка с наименьшей суммой станет центром.',
    note: 'Здесь нужны сами расстояния. Сумма квадратов может дать другой центр. Среднее арифметическое координат тоже может не совпасть ни с одной точкой.',
    example: `points = [(0, 0), (1, 0), (4, 0)]

def cost(p):
    total = 0
    for x, y in points:
        dx = x - p[0]
        dy = y - p[1]
        total += (dx**2 + dy**2)**0.5
    return total

print(min(points, key=cost))`,
    challenge: 'Добавь точки (5, 0) и (6, 0). Какая точка теперь в центре?',
  },
  {
    id: 'exam',
    title: 'Задание №27 ЕГЭ',
    topic: 'От центров к ответу',
    unlockAfter: 5,
    illustration: 21,
    theory:
      'Собери решение по шагам. Прочитай координаты, раздели точки на группы и найди их центры. Для каждого файла выполни расчёт отдельно. В этом примере центры уже найдены.',
    note: 'Пусть нужны целые части средних координат после умножения на 10 000. Сначала вычисли средние и только затем отбрось дробную часть. В своей задаче проверь формулировку.',
    example: `centers = [(1, 2), (4, 6), (7, 1)]
n = len(centers)

sx = sum(x for x, y in centers)
sy = sum(y for x, y in centers)

print(int(sx * 10000 / n))
print(int(sy * 10000 / n))`,
    challenge: 'Удали последний центр. Предскажи оба числа до запуска.',
  },
]
