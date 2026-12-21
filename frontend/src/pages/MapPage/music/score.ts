// Chord rows are MIDI pitches from bass to upper extensions.
const chords = {
  D: [38, 45, 54, 57, 62, 64, 69],
  A: [33, 40, 52, 57, 61, 64, 69],
  Bm: [35, 42, 50, 54, 57, 62, 66],
  G: [31, 38, 47, 54, 59, 62, 67],
  Em: [40, 47, 55, 59, 62, 66, 71],
  FmSharp: [30, 37, 49, 57, 61, 64, 69],
}
const progression = [
  'D',
  'A',
  'Bm',
  'G',
  'Em',
  'D',
  'G',
  'A',
  'Bm',
  'FmSharp',
  'G',
  'D',
  'Em',
  'G',
  'A',
  'A',
] as const
export function duration(theme: Theme) {
  return (60 / theme.bpm) * 4 * progression.length
}

export type Voice = 'strings' | 'harp' | 'flute' | 'glass' | 'horn' | 'piano' | 'pluck'
export type Theme = {
  scene: 'night' | 'rain' | 'ice' | 'clock' | 'nebula' | 'sunset'
  transpose: number
  title: string
  bpm: number
  bass: Voice
  // Alternate bass notes and inversions, in MIDI pitches per bar.
  roots: number[]
  lead: Voice
  backing: Voice
  pattern: number[]
  rhythm: number[]
  // One phrase per pair of bars, with rests marked by zero.
  phrases: number[][]
}
export const themes: Theme[] = [
  {
    title: 'Лунная долина',
    scene: 'night',
    transpose: -2,
    lead: 'piano',
    bpm: 59,
    bass: 'strings',
    roots: [38, 33, 35, 31, 40, 38, 31, 33, 35, 30, 31, 38, 40, 31, 33, 33],
    backing: 'harp',
    pattern: [-1, -1, 2, -1, 4, -1, -1, 5],
    rhythm: [0, 1.5, 2, 3, 4, 6],
    phrases: [
      [69, 74, 76, 78, 76, 73],
      [71, 74, 78, 81, 79, 74],
      [76, 79, 78, 71, 69, 66],
      [67, 71, 74, 78, 76, 0],
      [74, 78, 81, 83, 81, 76],
      [79, 78, 74, 71, 69, 74],
      [71, 74, 76, 78, 79, 74],
      [76, 73, 69, 0, 64, 0],
    ],
  },
  {
    title: 'Шёпот листвы',
    lead: 'flute',
    scene: 'rain',
    transpose: 3,
    bpm: 96,
    bass: 'pluck',
    roots: [43, 45, 47, 43, 40, 42, 43, 45, 35, 37, 43, 42, 40, 43, 45, 33],
    backing: 'pluck',
    pattern: [0, -1, 3, 1, -1, 4, 2, 3],
    rhythm: [0, 0.75, 1, 2.5, 4, 5, 5.75, 6],
    phrases: [
      [74, 76, 78, 69, 73, 76, 78, 76],
      [71, 73, 74, 66, 67, 71, 69, 67],
      [64, 66, 67, 71, 69, 66, 64, 62],
      [67, 69, 71, 74, 73, 69, 0, 0],
      [78, 81, 83, 78, 76, 73, 74, 76],
      [79, 81, 79, 71, 74, 69, 71, 69],
      [67, 69, 71, 76, 74, 71, 69, 67],
      [69, 71, 73, 76, 69, 0, 0, 0],
    ],
  },
  {
    title: 'Сердце кристалла',
    lead: 'glass',
    scene: 'ice',
    transpose: 0,
    bpm: 49,
    bass: 'strings',
    roots: [35, 37, 35, 31, 28, 30, 31, 33, 35, 30, 28, 35, 28, 31, 33, 37],
    backing: 'piano',
    pattern: [0, -1, -1, 3, -1, 2, -1, -1],
    rhythm: [0, 2.5, 3, 4.5, 6],
    phrases: [
      [78, 76, 74, 73, 69],
      [66, 71, 74, 79, 78],
      [76, 71, 67, 66, 69],
      [71, 74, 78, 76, 0],
      [83, 81, 78, 76, 73],
      [71, 67, 71, 74, 78],
      [79, 76, 71, 67, 74],
      [73, 69, 64, 69, 0],
    ],
  },
  {
    title: 'Орбиты времени',
    lead: 'strings',
    scene: 'clock',
    transpose: -4,
    bpm: 80,
    bass: 'piano',
    roots: [38, 40, 42, 43, 40, 45, 47, 45, 42, 37, 38, 42, 43, 47, 45, 40],
    backing: 'glass',
    pattern: [2, 4, 5, 4, 3, 5, 4, 3],
    rhythm: [0, 2, 4, 5.5, 6],
    phrases: [
      [62, 69, 73, 74, 76],
      [78, 74, 71, 69, 67],
      [64, 71, 74, 76, 78],
      [79, 78, 76, 73, 69],
      [71, 78, 81, 78, 76],
      [74, 71, 69, 66, 62],
      [64, 67, 71, 74, 79],
      [76, 73, 69, 0, 0],
    ],
  },
  {
    title: 'Паруса из звёзд',
    lead: 'harp',
    scene: 'nebula',
    transpose: 1,
    bpm: 63,
    bass: 'harp',
    roots: [43, 40, 38, 43, 40, 42, 43, 45, 47, 45, 43, 38, 40, 43, 45, 37],
    backing: 'flute',
    pattern: [2, -1, 3, -1, 4, -1, 5, -1],
    rhythm: [0, 0.5, 1.5, 2, 3, 4, 4.5, 5.5, 6.5],
    phrases: [
      [69, 74, 78, 81, 78, 76, 73, 69, 64],
      [66, 71, 74, 78, 74, 71, 74, 79, 78],
      [76, 71, 67, 64, 67, 69, 74, 78, 81],
      [83, 79, 78, 74, 71, 73, 76, 81, 0],
      [83, 81, 78, 74, 71, 73, 76, 78, 81],
      [79, 74, 71, 67, 71, 69, 66, 69, 74],
      [76, 79, 83, 79, 76, 74, 71, 67, 71],
      [69, 73, 76, 81, 76, 73, 69, 0, 0],
    ],
  },
  {
    title: 'Врата рассвета',
    lead: 'horn',
    scene: 'sunset',
    transpose: -3,
    bpm: 72,
    bass: 'horn',
    roots: [38, 33, 35, 31, 40, 38, 43, 45, 35, 30, 31, 38, 40, 43, 33, 33],
    backing: 'piano',
    pattern: [0, 1, 3, -1, 0, 2, 4, 3],
    rhythm: [0, 1.5, 2, 4, 6, 7],
    phrases: [
      [62, 66, 69, 73, 69, 64],
      [66, 69, 71, 74, 71, 67],
      [64, 67, 71, 69, 66, 62],
      [67, 71, 74, 76, 73, 69],
      [71, 74, 78, 76, 73, 69],
      [67, 71, 74, 78, 76, 74],
      [71, 74, 76, 79, 78, 74],
      [76, 73, 69, 64, 0, 0],
    ],
  },
]
export type Note = {
  voice: Voice
  pitch: number
  start: number
  length: number
  volume: number
  pan: number
}

export function score(theme: Theme) {
  const notes: Note[] = []
  const beat = 60 / theme.bpm
  function add(
    voice: Voice,
    pitch: number,
    time: number,
    length: number,
    volume: number,
    pan: number,
  ) {
    // Lower the third and sixth in the ice caverns (D minor).
    const minor = theme.scene === 'ice' && [6, 11].includes(pitch % 12)
    notes.push({
      voice,
      pitch: pitch + theme.transpose - (minor ? 1 : 0),
      start: time * beat,
      length: length * beat,
      volume,
      pan,
    })
  }
  progression.forEach((name, bar) => {
    const chord = chords[name]
    const t = bar * 4
    const bass = theme.roots[bar]
    const [, , third, fifth, upper] = chord
    switch (theme.lead) {
      case 'flute':
        for (const offset of [0, 1.5, 3])
          add('pluck', offset === 1.5 ? chord[1] : bass, t + offset, 0.64, 0.115, -0.16)
        add('flute', third, t + 1, 1.6, 0.044, 0.4)
        break
      case 'glass':
        add(theme.bass, bass, t, 4, 0.077, 0)
        add('glass', upper + 12, t + 0.42, 0.52, 0.034, 0.65)
        add('glass', upper + 12, t + 2.6, 0.9, 0.047, -0.65)
        add('glass', upper + 12, t + 3.1, 0.6, 0.026, 0.64)
        break
      case 'strings':
        for (let pulse = 0; pulse < 4; pulse++) {
          add(theme.bass, pulse % 2 ? fifth : bass, t + pulse, 0.58, 0.094, 0)
          add('pluck', upper + 12, t + pulse + 0.5, 0.25, 0.034, pulse % 2 ? 0.6 : -0.6)
        }
        break
      case 'harp':
        for (const offset of [0, 2]) {
          add(theme.bass, bass, t + offset, 1.8, 0.145, -0.1)
          add('harp', third, t + offset + 0.33, 1, 0.072, 0.28)
          add('harp', fifth, t + offset + 0.66, 1, 0.061, 0.55)
        }
        add('strings', upper, t, 3.8, 0.047, -0.46)
        break
      case 'horn':
        add(theme.bass, bass, t, 2.7, 0.1, 0)
        add('horn', chord[1], t + 2, 1.6, 0.073, 0.27)
        add('strings', fifth, t, 3.8, 0.046, 0.44)
        add('horn', upper, t + 0.08, 2.4, 0.036, 0.2)
        add('strings', third, t, 3.8, 0.052, -0.38)
        break
      default:
        add(theme.bass, bass, t, 4, 0.095, 0)
        for (const i of [2, 3, 4]) add('strings', chord[i], t, 3.8, 0.038, (i - 3) * 0.52)
    }
    theme.pattern.forEach((step, i) => {
      if (step < 0) return
      add(
        theme.backing,
        step === 0 ? bass : chord[step],
        t + i * 0.5 + (i % 2) * (theme.lead === 'flute' ? 0.145 : 0.025),
        1.12,
        (i === 0 ? 0.092 : 0.062) * (theme.backing === 'flute' ? 0.58 : 1),
        i % 2 ? 0.32 : -0.36,
      )
    })
  })
  theme.phrases.forEach((phrase, i) =>
    phrase.forEach((pitch, j) => {
      if (!pitch) return
      const offset = theme.rhythm[j]
      const length = (theme.rhythm[j + 1] ?? 8) - offset
      add(
        theme.lead,
        pitch,
        i * 8 + offset,
        length * 0.92,
        (j === 0 ? 0.128 : 0.112) *
          (theme.lead === 'flute' || theme.lead === 'horn' ? 0.77 : 1),
        0.08,
      )
      if (i >= 4 && i < 7 && j === 0) add('harp', pitch - 12, i * 8 + 0.04, 2, 0.073, -0.38)
    }),
  )
  return notes.sort((a, b) => a.start - b.start)
}
