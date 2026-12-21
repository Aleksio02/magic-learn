import { useEffect, useRef, useState } from 'react'
import { LearningStatus } from '../../features/learning/LearningStatus'
import { useOnline } from '../../shared/ui/useOnline'
import styles from '../../shared/ui/RouteStatus.module.css'

export function ConnectionNotice() {
  const online = useOnline()
  return online ? null : <OfflineNotice />
}
export function OfflineNotice() {
  const [dismissed, setDismissed] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    if (!element) return
    element.showModal()
    return () => element.close()
  }, [dismissed])
  if (dismissed)
    return (
      <button className={styles.badge} onClick={() => setDismissed(false)}>
        Нет сети
      </button>
    )
  return (
    <dialog
      className={styles.dialog}
      aria-label="Нет соединения"
      ref={dialog}
      onCancel={() => setDismissed(true)}
    >
      <LearningStatus kind="offline" resume={() => setDismissed(true)} />
    </dialog>
  )
}
