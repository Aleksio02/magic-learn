import { accountRoutes, isAccountPage } from './accountRoutes'
import { StatusRef } from '../../bindings/status'
import { ConnectionNotice, OfflineNotice } from './ConnectionNotice'
import { LearningStatus } from '../../features/learning/LearningStatus'
import { Resource } from '../../features/learning/Resource'
import { useClient, SessionContext } from '../../bindings/learning'
import { RouteBoundary, RouteStatus } from './RouteStatus'
import { lazy, Suspense, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'

const Guide = lazy(async () => ({
  default: (await import('../../features/onboarding/Guide')).Guide,
}))
const NotificationPreview = import.meta.env.DEV
  ? lazy(() => import('../../pages/NotificationPreview/NotificationPreview'))
  : null
const MascotPreview = import.meta.env.DEV
  ? lazy(() => import('../../pages/MascotPreview/MascotPreview'))
  : null
const AtlasPage = lazy(() => import('../../pages/AtlasPage/AtlasPage'))
const SettingsPage = lazy(() => import('../../pages/SettingsPage/SettingsPage'))
const ProfilePage = lazy(() => import('../../pages/ProfilePage/ProfilePage'))
const CoursesPage = lazy(() => import('../../pages/CoursesPage/CoursesPage'))
const GrimoirePage = lazy(() => import('../../pages/GrimoirePage/GrimoirePage'))
const AuthPage = lazy(() => import('../../pages/AuthPage/AuthPage'))
const MapPage = lazy(() => import('../../pages/MapPage/MapPage'))
const TaskPage = lazy(() => import('../../pages/TaskPage/TaskPage'))

const titles: Record<string, string> = {
  ...Object.fromEntries(accountRoutes.map(({ path, title }) => [path, title])),
  '/map': 'Карта уровней',
  '/atlas': 'Атлас знаний',
  '/settings': 'Настройки',
  '/profile': 'Личный кабинет',
  '/courses': 'Выбор курса',
  '/grimoire': 'Гримуар',
  '/notifications': 'Уведомления',
  '/mascot': 'Люми',
  '/locked': 'Задание пока недоступно',
}
export function AppRouter() {
  const { pathname } = useLocation()
  const client = useClient()
  const [status, setStatus] = useState<HTMLElement | null>(null)
  const navigate = useNavigate()
  const previewOffline = import.meta.env.DEV && pathname === '/status/offline'
  const title =
    (previewOffline ? 'Нет соединения' : titles[pathname]) ??
    (pathname.startsWith('/task/')
      ? 'Уровень ' + pathname.split('/').pop()
      : 'Страница не найдена')
  if (import.meta.env.DEV) {
    const back = () => navigate('/map', { replace: true })
    if (pathname === '/status/loading' || pathname === '/status/error') {
      const loading = pathname === '/status/loading'
      return (
        <>
          <title>{(loading ? 'Загрузка' : 'Ошибка загрузки') + ' · Magic Learn'}</title>
          {loading ? (
            <LearningStatus kind="loading" />
          ) : (
            <LearningStatus kind="error" retry={back} />
          )}
        </>
      )
    }
  }
  return (
    <RouteBoundary key={pathname === '/register' ? '/login' : pathname}>
      <title>{title + ' · Magic Learn'}</title>
      <Resource load={client.session}>
        {(session) => (
          <SessionContext.Provider value={session}>
            <Suspense fallback={<RouteStatus kind="loading" />}>
              <StatusRef.Provider value={setStatus}>
                <Routes>
                  {NotificationPreview && (
                    <Route path="/notifications" element={<NotificationPreview />} />
                  )}
                  {MascotPreview && <Route path="/mascot" element={<MascotPreview />} />}
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  {accountRoutes.map(({ path, mode }) => (
                    <Route key={path} path={path} element={<AuthPage mode={mode} />} />
                  ))}
                  <Route path="/grimoire" element={<GrimoirePage />} />
                  <Route path="/courses" element={<CoursesPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/atlas" element={<AtlasPage />} />
                  <Route path="/map" element={<MapPage />} />
                  {import.meta.env.DEV && (
                    <Route path="/status/offline" element={<MapPage />} />
                  )}
                  <Route path="/task/:taskId" element={<TaskPage />} />
                  <Route path="/locked" element={<RouteStatus kind="locked" />} />
                  <Route path="*" element={<RouteStatus kind="missing" />} />
                </Routes>
              </StatusRef.Provider>
              {!status && (previewOffline ? <OfflineNotice /> : <ConnectionNotice />)}
              {!status && session.mode !== 'demo' && !isAccountPage(pathname) && (
                <Guide key={pathname} path={pathname} />
              )}
            </Suspense>
          </SessionContext.Provider>
        )}
      </Resource>
    </RouteBoundary>
  )
}
