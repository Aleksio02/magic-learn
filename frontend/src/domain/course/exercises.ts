export const exercises = [
  {
    title: 'Самое большое число',
    instruction: 'Выведите наибольшее число списка values.',
    hint: 'Сравнивайте числа с первым элементом списка.',
    answer: (a: number[]) => Math.max(...a),
  },
  {
    title: 'Количество чётных',
    instruction: 'Выведите количество чётных чисел в списке values.',
    hint: 'У чётного числа остаток от деления на два равен нулю.',
    answer: (a: number[]) => a.filter((x) => x % 2 === 0).length,
  },
  {
    title: 'Максимальная сумма пары',
    instruction:
      'Найдите два соседних числа списка values, сумма которых максимальна. Выведите только эту сумму.',
    hint: 'Сложите первую пару. Затем пройдите по остальным соседним парам и обновляйте максимум.',
    answer: (a: number[]) => Math.max(...a.slice(1).map((value, index) => value + a[index])),
  },
  {
    title: 'Пики сигнала',
    instruction:
      'Датчик записал измерения в values. Выведите количество элементов, которые строго больше обоих соседей. Крайние элементы не учитывайте.',
    hint: 'Переберите индексы от 1 до len(values) - 2 и сравните каждое значение с предыдущим и следующим.',
    answer: (values: number[]) =>
      values.filter((value, i) => value > values[i - 1] && value > values[i + 1]).length,
  },
]
export const inputs = [
  [3, 7, -2, 8, 5],
  [-8, -3, -5],
  [0, 0],
  [9, -2, 4, 11],
  [1, 3, 3, 1, 0],
]

export function exerciseFor(level: number) {
  // Level 1 uses the rescue simulation.
  return exercises[level - 2]
}

export function evaluateSolution(level: number, outputs: string[]) {
  const exercise = exerciseFor(level)
  const tests = inputs.map((input, index) => {
    const expected = String(exercise.answer(input))
    const actual = outputs[index]
    return { expected, actual, passed: expected === actual }
  })
  return {
    tests,
    passed: outputs.length === inputs.length && tests.every((test) => test.passed),
  }
}
