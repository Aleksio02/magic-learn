import { createContext, type RefCallback } from 'react'

// A full-page status temporarily replaces the page targeted by the guided tour.
export const StatusRef = createContext<RefCallback<HTMLElement> | null>(null)
