import type { Note, Voice, Theme } from './score'

const partials: Record<Voice, number[]> = {
  strings: [1, 0.32, 0.16, 0.07, 0.03],
  flute: [1, 0.05, 0.115, 0.016],
  harp: [1, 0.26, 0.12, 0.045],
  glass: [1, 0.04],
  horn: [1, 0.68, 0.28, 0.1, 0.035],
  piano: [1, 0.28, 0.075, 0.026],
  pluck: [1, 0.13, 0.035],
}

// Reuse the same wavetables while moving across the map.
export function instruments(ctx: AudioContext) {
  const waves = new Map<Voice, PeriodicWave>()
  function wave(voice: Voice) {
    let shape = waves.get(voice)
    if (!shape) {
      const values = [0, ...partials[voice]]
      shape = ctx.createPeriodicWave(new Float32Array(values.length), new Float32Array(values))
      waves.set(voice, shape)
    }
    return shape
  }

  return function play(target: AudioNode, theme: Theme, note: Note, start: number) {
    const { voice, pan, pitch, length, volume } = note
    const frequency = 440 * 2 ** ((pitch - 69) / 12)
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    stereo.connect(target)

    function layer(
      ratio: number,
      level: number,
      attack: number,
      hold: number,
      tail: number,
      voiceType: Voice = voice,
    ) {
      const osc = ctx.createOscillator()
      osc.setPeriodicWave(wave(voiceType))
      osc.frequency.value = frequency * ratio
      const amp = ctx.createGain()
      const peak = level * volume
      const off = start + attack + hold
      amp.gain.setValueAtTime(0, start)
      amp.gain.linearRampToValueAtTime(peak, start + attack)
      if (hold > 0) amp.gain.linearRampToValueAtTime(peak * 0.73, off)
      amp.gain.exponentialRampToValueAtTime(0.00001, off + tail)
      if (voiceType === 'flute') {
        osc.detune.setValueAtTime(-21, start)
        osc.detune.linearRampToValueAtTime(0, start + 0.075)
        const vibrato = ctx.createOscillator()
        const depth = ctx.createGain()
        vibrato.frequency.value = 5.1
        depth.gain.value = 9
        vibrato.connect(depth).connect(osc.detune)
        vibrato.start(start + 0.09)
        vibrato.stop(off + tail)
      }
      osc.connect(amp).connect(stereo)
      osc.start(start)
      osc.stop(off + tail)
    }
    switch (voice) {
      case 'glass':
        layer(1, 0.72, 0.012, 0, theme.scene === 'ice' ? 3.9 : 1.55)
        layer(2.708, 0.18, 0.005, 0, 0.62)
        layer(4.09, 0.07, 0.003, 0, 0.24)
        break
      case 'strings': {
        const rise = Math.min(0.57, length * 0.48)
        layer(0.997, 0.52, rise, length - rise, 2)
        layer(1.003, 0.52, rise, length - rise, 2)
        break
      }
      case 'flute':
        layer(1, 0.81, 0.085, Math.max(0, length - 0.17), 0.43)
        break
      case 'pluck':
        layer(1, 1, 0.005, 0, 0.53)
        layer(3.96, 0.29, 0.003, 0, 0.109)
        break
      case 'piano':
        layer(1, 0.83, 0.016, 0, Math.min(4.6, length + 2.6))
        layer(1.002, 0.21, 0.022, 0, 2.1)
        layer(2.001, 0.18, 0.009, 0, 0.61)
        break
      case 'harp':
        layer(1, 0.94, 0.018, 0, 2.55)
        layer(2.003, 0.23, 0.012, 0, 0.82)
        break
      case 'horn':
        layer(1, 0.82, 0.16, Math.max(0, length - 0.22), 1.08)
        layer(0.995, 0.26, 0.18, Math.max(0, length - 0.28), 1.12)
        break
    }
  }
}
