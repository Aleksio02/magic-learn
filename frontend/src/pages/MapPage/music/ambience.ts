import type { Theme } from './score'

// Stereo wind and rain share one noise buffer. Each landscape colours it differently.
export function makeNoise(ctx: AudioContext) {
  const buffer = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  return buffer
}

const climate = {
  night: [720, 0.023, 0.09],
  rain: [1480, 0.008, 0.16],
  ice: [490, 0.052, 0.14],
  clock: [1100, 0.028, 0.08],
  nebula: [350, 0.055, 0.12],
  sunset: [610, 0.022, 0.18],
}

export function atmosphere(
  ctx: AudioContext,
  target: AudioNode,
  noise: AudioBuffer,
  scene: Theme['scene'],
) {
  const [frequency, level, speed] = climate[scene]
  const air = ctx.createBufferSource()
  air.buffer = noise
  air.loop = true
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = frequency
  filter.Q.value = scene === 'rain' ? 0.58 : 1.8
  const gain = ctx.createGain()
  gain.gain.value = level
  const swell = ctx.createOscillator()
  swell.frequency.value = speed
  const depth = ctx.createGain()
  depth.gain.value = level * (scene === 'rain' ? 0.25 : 0.47)
  swell.connect(depth).connect(gain.gain)
  air.connect(filter).connect(gain).connect(target)
  swell.start()
  air.start()
  return (time: number) => {
    air.stop(time)
    swell.stop(time)
  }
}

// Small accents follow the weather and the moving details of each illustration.
export function accent(
  ctx: AudioContext,
  target: AudioNode,
  scene: Theme['scene'],
  bar: number,
  start: number,
  beat: number,
) {
  function sound(
    time: number,
    from: number,
    to: number,
    length: number,
    level: number,
    pan: number,
  ) {
    const source = ctx.createOscillator()
    const envelope = ctx.createGain()
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    source.frequency.setValueAtTime(from, time)
    source.frequency.exponentialRampToValueAtTime(to, time + length * 0.79)
    envelope.gain.setValueAtTime(0, time)
    envelope.gain.linearRampToValueAtTime(level, time + length * 0.21)
    envelope.gain.exponentialRampToValueAtTime(0.00001, time + length)
    source.connect(envelope).connect(stereo).connect(target)
    source.start(time)
    source.stop(time + length)
  }
  switch (scene) {
    case 'night':
      if (bar % 3 !== 1)
        for (let i = 0; i < 4; i++)
          sound(start + 0.28 + i * 0.078, 3110, 3180, 0.074, 0.005, bar % 2 ? 0.67 : -0.73)
      break
    case 'rain':
      if (bar % 3 === 0) {
        sound(start + 0.13, 1490, 2290, 0.23, 0.025, -0.58)
        sound(start + 0.34, 1920, 1240, 0.27, 0.019, -0.55)
        sound(start + 1.18, 1270, 1840, 0.2, 0.012, 0.73)
      }
      for (let i = 0; i < 8; i++)
        sound(start + ((i + 0.5) * beat) / 2, 126, 69, 0.158, i % 3 ? 0.025 : 0.065, 0.15)
      break
    case 'ice':
      sound(start + 0.16, 712, 1540, 0.115, 0.045, 0.58)
      sound(start + 0.61, 712, 1540, 0.115, 0.015, -0.7)
      break
    case 'clock':
      for (let i = 0; i < 4; i++)
        sound(start + i * beat, i % 2 ? 1240 : 980, 620, 0.058, 0.035, i % 2 ? 0.52 : -0.52)
      break
    case 'nebula':
      sound(start, 138.59, 138.59, beat * 4, 0.051, -0.5)
      sound(start, 207.65, 207.65, beat * 4, 0.038, 0.52)
      break
    case 'sunset':
      sound(start, 116, 43, 0.75, 0.115, 0)
      sound(start + 2.5 * beat, 96, 46, 0.55, 0.055, 0.23)
      break
  }
}
