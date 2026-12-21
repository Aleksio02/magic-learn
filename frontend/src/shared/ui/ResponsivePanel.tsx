import { useLayoutEffect, useRef, type ReactNode } from 'react'
import styles from './ResponsivePanel.module.css'

import { useMediaQuery } from './useMediaQuery'

interface Props {
  children: ReactNode
  label: string
  close: () => void
}
export function ResponsivePanel({ children, label, close }: Props) {
  const modal = useMediaQuery('(max-width:1199px)')
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    if (!modal) return
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [modal])
  if (!modal) return children
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={styles.overlay}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      {children}
    </dialog>
  )
}
