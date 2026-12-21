import { useLayoutEffect, useMemo, type ReactNode } from 'react'
import { usePreferences } from '../bindings/preferences'
import { preferences } from '../services/preferences'
import { updateEffectsVolume } from '../services/effects'
import { MascotBehavior } from '../shared/ui/Mascot/behavior'

export function Appearance({ children }: { children: ReactNode }) {
  const { motion, scale, contrast, focus, economy, follow, greetings, effects } =
    usePreferences()
  const behavior = useMemo(() => ({ follow, greetings }), [follow, greetings])
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.motion = String(motion)
    root.dataset.economy = String(economy)
    root.dataset.contrast = String(contrast)
    root.dataset.focus = String(focus)
    root.style.fontSize = scale + '%'
  }, [motion, scale, contrast, focus, economy])
  useLayoutEffect(() => {
    updateEffectsVolume()
  }, [effects])
  useLayoutEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (!event.key || /^(audio|map|display|alerts|lumi)\./.test(event.key))
        preferences.refresh()
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])
  return <MascotBehavior.Provider value={behavior}>{children}</MascotBehavior.Provider>
}
