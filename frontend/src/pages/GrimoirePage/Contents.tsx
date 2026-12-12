import { useLayoutEffect, useRef, useState } from 'react'
import type { Lesson } from '../../services/grimoire'
import styles from './GrimoirePage.module.css'

interface ContentsProps {
  chapters: Lesson[]
  close: () => void
  select: (index: number) => void
}

export function Contents({ chapters, close, select }: ContentsProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [search, setSearch] = useState('')
  const [favorites, setFavorites] = useState(false)
  const query = search.trim().toLowerCase()
  const results = chapters.filter((chapter) => {
    if (favorites && !chapter.favorite) return false
    const text = [chapter.title, chapter.topic, chapter.theory, chapter.note, chapter.example]
    return text.some((part) => part.toLowerCase().includes(query))
  })

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      className={styles.contents}
      ref={ref}
      onCancel={close}
      aria-label="Оглавление"
      onClick={(event) => {
        if (event.currentTarget === event.target) close()
      }}
    >
      <div>
        <header>
          <h2>Оглавление</h2>
          <button aria-label="Закрыть" onClick={close}>
            ×
          </button>
        </header>
        <input
          type="search"
          placeholder="Найти тему или функцию Python"
          aria-label="Поиск по гримуару"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button aria-pressed={favorites} onClick={() => setFavorites(!favorites)}>
          {favorites ? '★' : '☆'} Избранное
        </button>
        {results.length === 0 && (
          <p>
            {favorites && !query
              ? 'Нажми на звезду рядом с названием главы, чтобы добавить её сюда.'
              : 'По этому запросу ничего не найдено.'}
          </p>
        )}
        {results.map((chapter) => (
          <button
            className={styles.row}
            key={chapter.id}
            onClick={() => select(chapters.indexOf(chapter))}
          >
            {chapter.title}
            <small>
              {!chapter.unlocked
                ? 'После уровня ' + chapter.unlockAfter
                : chapter.studied
                  ? 'Изучено'
                  : chapter.favorite
                    ? '★'
                    : ''}
            </small>
          </button>
        ))}
      </div>
    </dialog>
  )
}
