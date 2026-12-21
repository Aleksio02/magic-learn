import { Appearance } from './Appearance'
import { notificationScope } from './router/accountRoutes'
import { Notifications } from '../features/notifications/Notifications'
import { useLocation } from 'react-router-dom'
import { catalogScenario } from '../services/demo/scenarios'
import { LearningContext } from '../bindings/learning'
import { localClient } from '../services/demo/client'
import type { LearningClient } from '../services/contracts/learning'
import { useEffect } from 'react'
import { installEffects } from '../services/effects'
import { AppRouter } from './router/AppRouter'

const defaultClient = import.meta.env.DEV
  ? catalogScenario(localClient, import.meta.env.VITE_CATALOG_SCENARIO)
  : localClient
export function App({ client = defaultClient }: { client?: LearningClient }) {
  useEffect(installEffects, [])
  const { pathname } = useLocation()
  return (
    <LearningContext.Provider value={client}>
      <Appearance>
        <Notifications key={notificationScope(pathname)}>
          <AppRouter />
        </Notifications>
      </Appearance>
    </LearningContext.Provider>
  )
}
