import { volume } from './preferences'

let context: AudioContext | undefined
let output: GainNode | undefined

export function updateEffectsVolume() {
  if (output)
    output.gain.setTargetAtTime(volume('effects') / 100, output.context.currentTime, 0.012)
}

function synthesize(audio: AudioContext, bus: GainNode, kind: string, step: number) {
  const now = audio.currentTime
  function note(
    hz: number,
    delay: number,
    duration: number,
    level: number,
    end = hz,
    attack = 0.008,
    type: OscillatorType = 'sine',
  ) {
    const oscillator = audio.createOscillator()
    const envelope = audio.createGain()
    const start = now + delay
    oscillator.type = type
    oscillator.frequency.setValueAtTime(hz, start)
    oscillator.frequency.exponentialRampToValueAtTime(end, start + duration * 0.75)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(level, start + attack)
    envelope.gain.exponentialRampToValueAtTime(0.00001, start + duration)
    oscillator.connect(envelope).connect(bus)
    oscillator.start(start)
    oscillator.stop(start + duration)
  }
  switch (kind) {
    case 'lumi':
      note(548, 0, 0.18, 0.065, 722, 0.037)
      note(671, 0.1, 0.21, 0.045, 597, 0.048)
      break
    case 'portal': {
      // A breath of filtered air, leaving the new music unobstructed.
      const noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.31), audio.sampleRate)
      const samples = noise.getChannelData(0)
      for (let i = 0; i < samples.length; i++) {
        samples[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / samples.length) ** 2
      }
      const source = audio.createBufferSource()
      source.buffer = noise
      const filter = audio.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.value = 1.6
      filter.frequency.setValueAtTime(340, now)
      filter.frequency.exponentialRampToValueAtTime(1420, now + 0.3)
      const gain = audio.createGain()
      gain.gain.value = 0.19
      source.connect(filter).connect(gain).connect(bus)
      source.start(now)
      break
    }
    case 'locked':
      note(164, 0, 0.18, 0.049, 151, 0.022)
      break
    case 'island': {
      const root = [294, 330, 370, 440, 494][step % 5]
      note(root, 0, 0.43, 0.075, root, 0.022)
      note(root * 2.002, 0.008, 0.25, 0.016)
      break
    }
  }
}

export function playEffect(kind = 'island', step = 0) {
  if (!window.AudioContext || !volume('effects')) return
  try {
    if (!context || context.state === 'closed') {
      context = new AudioContext()
      output = context.createGain()
      output.gain.value = volume('effects') / 100
      output.connect(context.destination)
    }
    if (context.state !== 'running') void context.resume().catch(() => {})
    if (output) synthesize(context, output, kind, step)
  } catch {
    // Audio is optional. Restricted browsers must still allow navigation.
  }
}

export function installEffects() {
  function click(event: MouseEvent) {
    const target = event.target
    if (!(target instanceof Element)) return
    const control = target.closest<HTMLElement>('[data-effect]')
    if (!control || control.matches(':disabled,[aria-disabled="true"]')) return
    playEffect(control.dataset.effect, Number(control.dataset.tone ?? 0))
  }
  document.addEventListener('click', click, true)
  return () => {
    document.removeEventListener('click', click, true)
    void context?.close()
    context = undefined
    output = undefined
  }
}
