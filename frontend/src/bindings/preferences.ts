import { useSyncExternalStore } from 'react'
import { preferences } from '../services/preferences'
export function usePreferences() {
  return useSyncExternalStore(preferences.subscribe, preferences.getSnapshot)
}
