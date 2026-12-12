import { Guide } from '../../features/onboarding/Guide'
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

const MascotPreview = import.meta.env.DEV
  ? lazy(() => import('../../pages/MascotPreview/MascotPreview'))
  : null
const AtlasPage = lazy(() => import('../../pages/AtlasPage/AtlasPage'))
const ProfilePage = lazy(() => import('../../pages/ProfilePage/ProfilePage'))
const CoursesPage = lazy(() => import('../../pages/CoursesPage/CoursesPage'))
const GrimoirePage = lazy(() => import('../../pages/GrimoirePage/GrimoirePage'))
const AuthPage = lazy(() => import('../../pages/AuthPage/AuthPage'))
const MapPage = lazy(() => import('../../pages/MapPage/MapPage'))
const TaskPage = lazy(() => import('../../pages/TaskPage/TaskPage'))

export function AppRouter() {
  const { pathname } = useLocation()
  return (
    <Suspense fallback={<p role="status">Загружаем мир…</p>}>
      <Routes>
        {MascotPreview && <Route path="/mascot" element={<MascotPreview />} />}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/grimoire" element={<GrimoirePage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/atlas" element={<AtlasPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/task/:taskId" element={<TaskPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Guide key={pathname} path={pathname} />
    </Suspense>
  )
}
