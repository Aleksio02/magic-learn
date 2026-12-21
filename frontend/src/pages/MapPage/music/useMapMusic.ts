import { useCallback, useEffect, useRef, useState } from 'react'
import { saveSound, soundEnabled, volume, saveVolume } from '../../../services/preferences'
import { MapMusic } from './MapMusic'

export function useMapMusic(region: number) {
  const player = useRef<MapMusic | null>(null)
  const [sound, setSound] = useState(false)
  const [failed, setFailed] = useState(false)
  const stop = useCallback(() => {
    player.current?.close()
    player.current = null
  }, [])
  const fail = useCallback(() => {
    stop()
    setSound(false)
    setFailed(true)
  }, [stop])
  const enable = useCallback(() => {
    if (player.current) return
    try {
      const music = new MapMusic()
      player.current = music
      void music.context
        .resume()
        .then(() => {
          if (player.current !== music) return
          saveSound(true)
          setSound(true)
          setFailed(false)
        })
        .catch(() => {
          if (player.current === music) fail()
        })
    } catch {
      fail()
    }
  }, [fail])
  useEffect(() => {
    const controller = new AbortController()
    if (soundEnabled() && volume('music') && window.AudioContext) {
      const restore = (event: Event) => {
        controller.abort()
        if (event.target instanceof Element && event.target.closest('[data-map-music]')) return
        enable()
      }
      window.addEventListener('pointerdown', restore, { signal: controller.signal })
      window.addEventListener('keydown', restore, { signal: controller.signal })
    }
    return () => {
      controller.abort()
      stop()
    }
  }, [enable, stop])
  useEffect(() => {
    const music = player.current
    if (!sound || !music) return
    try {
      music.visit(region)
    } catch {
      queueMicrotask(() => {
        if (player.current === music) fail()
      })
    }
  }, [region, sound, fail])
  function toggle() {
    if (!sound) {
      if (!volume('music')) saveVolume('music', 55)
      enable()
      return
    }
    saveSound(false)
    stop()
    setSound(false)
  }
  function adjustVolume(value: number) {
    if (value === 0) {
      saveSound(false)
      stop()
      setSound(false)
    } else if (player.current) player.current.setVolume(value)
    else enable()
  }
  return { sound, failed, toggle, adjustVolume }
}
