export const categories = {
  sound: {
    name: 'Звук',
    path: 'M9 17V6l11-3v12M9 9l11-3M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
  },
  screen: {
    name: 'Интерфейс',
    path: 'M2 4h20v14H2zM8 22h8m-4-4v4M8 11l3-1 1-3 1 3 3 1-3 1-1 3-1-3z',
  },
  alerts: {
    name: 'Уведомления',
    path: 'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0M12 2V1',
  },
  lumi: {
    name: 'Люми и обучение',
    path: 'M3 12 2 3l7 4h6l7-4-1 9 1 3-10 7L2 15zM7 13h1m8 0h1m-6 3h2l-1 1z',
  },
  account: {
    name: 'Аккаунт',
    path: 'M17 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0M3 22a9 8 0 0 1 18 0Z',
  },
}
export type Category = keyof typeof categories
