// Одна таблица связывает адрес, режим формы и заголовок вкладки.
export const accountRoutes = [
  { path: '/login', mode: 'login', title: 'Вход' },
  { path: '/register', mode: 'register', title: 'Регистрация' },
  { path: '/forgot-password', mode: 'forgot', title: 'Восстановление пароля' },
  { path: '/verify-email', mode: 'verify', title: 'Подтверждение почты' },
  { path: '/change-password', mode: 'change', title: 'Смена пароля' },
] as const

export function isAccountPage(pathname: string) {
  return pathname === '/' || accountRoutes.some((route) => route.path === pathname)
}

export function notificationScope(pathname: string) {
  if (isAccountPage(pathname)) return 'auth'
  return pathname === '/notifications' ? 'preview' : 'learning'
}
