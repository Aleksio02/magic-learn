import type { useDraft } from './useDraft'

import styles from './DraftBar.module.css'

interface Props {
  draft: ReturnType<typeof useDraft>
  busy: boolean
}
function draftStatus(draft: Props['draft']) {
  if (draft.conflict) return 'Есть другая версия'
  if (draft.temporary) return 'Только в памяти · скачай код'
  if (!draft.saved)
    return draft.recall && draft.canReset ? 'Проверка пройдена' : 'Исходный код'
  if (draft.expires) return 'До закрытия вкладки'
  if (draft.canUndo) return 'Сброс можно отменить'
  return draft.restored ? 'Черновик восстановлен' : 'Черновик сохранён'
}
export function DraftBar({ draft, busy }: Props) {
  const status = draftStatus(draft)
  function download() {
    const url = URL.createObjectURL(
      new Blob([draft.code], { type: 'text/plain;charset=utf-8' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = draft.filename
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <div
      className={styles.bar}
      data-warning={draft.conflict || draft.temporary || (draft.expires && draft.saved)}
    >
      <span role="status">
        {draft.recall ? 'По памяти · ' : ''}
        {status}
        {draft.assisted ? ' · с подсказкой' : ''}
      </span>
      <div className={styles.actions}>
        <button
          type="button"
          onClick={download}
          title="Скачать код Python"
          aria-label="Скачать код Python · ↓ .py"
        >
          ↓ .py
        </button>
        <button
          type="button"
          title={
            draft.canUndo
              ? 'Восстановить предыдущий код'
              : 'Вернуть исходный код и начать новую попытку'
          }
          disabled={busy || draft.conflict || !draft.canReset}
          onClick={draft.reset}
        >
          {draft.canUndo ? '↶ Отменить сброс' : '↺ Сбросить'}
        </button>
      </div>
      {draft.conflict && (
        <div role="alert" className={styles.conflict}>
          <span>В другой вкладке код изменился. Перед выбором можно скачать свою копию.</span>
          <button type="button" disabled={busy} onClick={draft.loadOther}>
            Открыть другую
          </button>
          <button type="button" disabled={busy} onClick={draft.keepMine}>
            Сохранить мою
          </button>
        </div>
      )}
    </div>
  )
}
export function ResultNotice({ stale }: { stale: boolean }) {
  return stale ? (
    <p className={styles.notice} role="status">
      Код изменён. Запусти его заново, чтобы обновить результат.
    </p>
  ) : null
}
