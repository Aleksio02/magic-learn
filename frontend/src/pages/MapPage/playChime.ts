import { regions } from '../../domain/course/regions'
export function playChime(audio: AudioContext, region: number) {
  const start = audio.currentTime
  for (const [index, ratio] of [1, 1.5, 2, 2.5].entries()) {
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    const time = start + index * 0.14
    tone.frequency.value = regions[region].note * ratio
    volume.gain.setValueAtTime(0, time)
    volume.gain.linearRampToValueAtTime(0.045, time + 0.035)
    volume.gain.exponentialRampToValueAtTime(0.0001, time + 1.7)
    tone.connect(volume).connect(audio.destination)
    tone.start(time)
    tone.stop(time + 1.8)
  }
}
