const icons = {
  atlas:
    'M5 6l8 5 6-7m-6 7 5 8M13 11l-9 7M3 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M11 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0M17 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0M2 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0M16 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  home: 'M2 11 12 2l10 9v10h-7v-7H9v7H2Z',
  book: 'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',
  chart: 'M3 21v-6h4v6zM10 21V9h4v12zM17 21V3h4v18z',
  trophy: 'M6 3h12v5c0 10-12 10-12 0ZM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-5 1h10',
  settings:
    'M10 2h4l1 3 3 1 3 0 1 4-2 2 2 3-2 4-4-1-2 4h-4l-2-4-4 1-2-4 2-3-2-2 1-4h3l3-1ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  exit: 'M10 3H3v18h7m-2-9h14m-5-5 5 5-5 5',
  user: 'M17 7a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 22a9 8 0 0 1 18 0Z',
  star: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  code: 'm7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
  flask: 'M8 3h8m-6 0v7L4 19q-1 3 3 3h10q4 0 3-3l-6-9V3M7 15h10',
  crown: 'M3 6l5 5 4-8 4 8 5-5-2 12H5Zm3 15h12',
  fire: 'M12 2q6 5 3 10 4-2 4-5c7 15-12 20-15 9Q2 11 8 7q-1 4 2 5 4-4 2-10Z',
}
export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="26"
      height="26"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      fill={['home', 'fire', 'user', 'chart'].includes(name) ? 'currentColor' : 'none'}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={icons[name]} />
    </svg>
  )
}
