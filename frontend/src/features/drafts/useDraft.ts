import { useEffect, useRef, useState } from 'react'
import { drafts, draftsExpire, type Material, type Snapshot } from '../../services/drafts'

// Редактор передаёт полный текст. У каждого задания и режима свой экземпляр хука.
export function useDraft(
  kind: Material,
  id: string | number,
  starter: string,
  recall = false,
) {
  const [file] = useState(() => drafts.open(kind, id, starter, undefined, undefined, recall))
  const [snapshot, update] = useState(file.load)
  const current = useRef(snapshot)
  const [restored, setRestored] = useState(() => file.saved())
  const [attempt, setAttempt] = useState(0)
  const [checkedCode, setCheckedCode] = useState<string | null>(null)
  const [conflict, setConflict] = useState(false)
  const unsaved = useRef(false)
  const [temporary, setTemporary] = useState(file.temporary)
  const [saved, setSaved] = useState(file.saved)
  const [expires] = useState(draftsExpire)
  const { code, assisted, startedAt, undo } = snapshot
  const atRisk = conflict || temporary || (expires && saved)

  useEffect(() => {
    function check() {
      setConflict(unsaved.current || file.changed())
    }
    window.addEventListener('storage', check)
    window.addEventListener('pageshow', check)
    return () => {
      window.removeEventListener('storage', check)
      window.removeEventListener('pageshow', check)
    }
  }, [file])
  useEffect(() => {
    if (!atRisk) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [atRisk])

  function display(next: Snapshot) {
    current.current = next
    update(next)
    setSaved(file.saved())
    setTemporary(file.temporary())
  }
  function persist(next: Snapshot, overwrite = false) {
    // Отложенная запись может потерять последние изменения при закрытии вкладки.
    const committed = file.commit(next, overwrite)
    unsaved.current = !committed
    setConflict(!committed)
    setRestored(false)
    display(next)
  }
  function setCode(value: string) {
    const previous = current.current
    if (value !== previous.code) persist({ ...previous, code: value, undo: null })
  }
  function reset() {
    if (undo) {
      persist({ ...undo, assisted: undo.assisted || assisted, undo: null })
    } else {
      persist({
        code: starter,
        assisted: false,
        startedAt: Date.now(),
        undo: { code, assisted, startedAt },
      })
    }
    setAttempt((n) => n + 1)
  }
  function loadOther() {
    unsaved.current = false
    display(file.reload())
    setRestored(file.saved())
    setConflict(false)
    setAttempt((n) => n + 1)
  }
  function finishRecall() {
    if (!recall || unsaved.current || file.changed() || current.current !== snapshot) return
    file.commit({ code: starter, assisted: false, startedAt: Date.now(), undo: null })
    setSaved(false)
    setTemporary(file.temporary())
    setRestored(false)
  }
  return {
    recall,
    code,
    setCode,
    reset,
    attempt,
    assisted,
    startedAt,
    finishRecall,
    usedHint: () => persist({ ...current.current, assisted: true }),
    canReset: code !== starter || undo !== null || assisted,
    canUndo: undo !== null,
    temporary,
    saved,
    expires,
    restored,
    conflict,
    loadOther,
    keepMine: () => persist(current.current, true),
    filename: kind + '-' + id + (recall ? '-review' : '') + '.py',
    markRun: () => setCheckedCode(code),
    stale: checkedCode !== null && checkedCode !== code,
  }
}
