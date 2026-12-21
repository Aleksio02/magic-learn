import { volume } from '../../../services/preferences'
import { accent, atmosphere, makeNoise } from './ambience'
import { instruments } from './render'
import { duration, score, themes } from './score'

const crossfade = 0.32
const echoSeconds = {
  night: 0.31,
  rain: 0.17,
  ice: 0.445,
  clock: 0.375,
  nebula: 0.47,
  sunset: 0.29,
}

export class MapMusic {
  readonly context = new AudioContext()
  private output = this.context.createGain()
  private scores = new Map<number, ReturnType<typeof score>>()
  private play = instruments(this.context)
  private noise = makeNoise(this.context)
  private active?: { region: number; stop: (time: number) => void }

  constructor() {
    this.output.gain.value = volume('music') / 100
    this.output.connect(this.context.destination)
  }

  setVolume(value: number) {
    this.output.gain.setTargetAtTime(value / 100, this.context.currentTime, 0.025)
  }

  visit(region: number) {
    if (this.active?.region === region) return
    const ctx = this.context
    const theme = themes[region]
    const notes = this.scores.get(region) ?? score(theme)
    this.scores.set(region, notes)
    const beat = 60 / theme.bpm
    const loop = duration(theme)

    // The channel includes the landscape, melody and reflections. No old echo escapes the fade.
    const channel = ctx.createGain()
    const input = ctx.createGain()
    input.connect(channel).connect(this.output)
    const echo = ctx.createDelay()
    echo.delayTime.value = echoSeconds[theme.scene]
    const damp = ctx.createBiquadFilter()
    damp.frequency.value = theme.scene === 'ice' ? 4800 : 2400
    const wet = ctx.createGain()
    wet.gain.value = theme.scene === 'ice' ? 0.41 : theme.scene === 'nebula' ? 0.34 : 0.17
    input.connect(echo).connect(damp).connect(wet).connect(channel)
    wet.connect(echo)
    const now = ctx.currentTime
    this.active?.stop(now)
    channel.gain.setValueAtTime(0, now)
    channel.gain.linearRampToValueAtTime(0.73, now + 0.105)
    channel.gain.linearRampToValueAtTime(1, now + crossfade)
    const stopAir = atmosphere(ctx, input, this.noise, theme.scene)

    // Schedule only the near future, rather than rendering an entire loop before playback.
    let origin = now + 0.008
    let cursor = 0
    let bar = 0
    const schedule = () => {
      const time = ctx.currentTime
      // Skip elapsed bars after a background tab resumes instead of replaying them.
      if (time > origin + loop) {
        origin += Math.floor((time - origin) / loop) * loop
        cursor = 0
        bar = 0
      }
      const horizon = time + 1.25
      while (origin + notes[cursor].start < horizon) {
        const note = notes[cursor++]
        const at = origin + note.start
        if (at >= time - 0.03) this.play(input, theme, note, Math.max(at, time))
        if (cursor === notes.length) {
          origin += loop
          cursor = 0
          bar = 0
        }
      }
      while (bar < theme.roots.length && origin + bar * 4 * beat < horizon) {
        const at = origin + bar * 4 * beat
        if (at >= time - 0.03) accent(ctx, input, theme.scene, bar, Math.max(time, at), beat)
        bar++
      }
    }
    const timer = window.setInterval(schedule, 180)
    this.active = {
      region,
      stop: (time) => {
        window.clearInterval(timer)
        const level = channel.gain.value
        channel.gain.cancelScheduledValues(time)
        channel.gain.setValueAtTime(level, time)
        channel.gain.linearRampToValueAtTime(0, time + crossfade)
        stopAir(time + crossfade)
        window.setTimeout(() => {
          channel.disconnect()
          wet.disconnect()
          input.disconnect()
        }, 400)
      },
    }
    schedule()
  }

  close() {
    this.active?.stop(this.context.currentTime)
    this.active = undefined
    void this.context.close()
  }
}
