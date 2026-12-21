import { useId, useState } from 'react'
import styles from './AuthForm.module.css'

interface Props {
  label: string
  name: 'password' | 'currentPassword' | 'confirmation'
  current?: boolean
  placeholder?: string
}
export function PasswordField({ name, label, current = false, placeholder }: Props) {
  const [visible, setVisible] = useState(false)
  const id = useId()
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className={styles.password}>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          name={name}
          required
          autoComplete={current ? 'current-password' : 'new-password'}
          minLength={current ? undefined : 8}
          placeholder={placeholder}
        />
        <button
          type="button"
          aria-pressed={visible}
          aria-label={(visible ? 'Скрыть' : 'Показать') + ' пароль · ' + label}
          onClick={() => setVisible(!visible)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="m3 3 18 18" />}
          </svg>
        </button>
      </div>
    </div>
  )
}
