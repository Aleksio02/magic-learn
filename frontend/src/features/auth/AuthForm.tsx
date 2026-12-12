import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { authenticate, type AuthMode } from '../../services/auth'
import styles from './AuthForm.module.css'

export function AuthForm({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate()
  const register = mode === 'register'
  const [visible, setVisible] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email')).trim()
    const password = String(fields.get('password'))
    setError('')

    if (register && password !== fields.get('confirmation')) {
      setError('Пароли не совпадают.')
      return
    }

    setPending(true)
    try {
      await authenticate(mode, email, password)
      void navigate('/courses', { replace: true })
    } catch (failure) {
      setError(
        failure instanceof TypeError
          ? 'Сервер недоступен. Попробуйте ещё раз.'
          : failure instanceof Error
            ? failure.message
            : 'Не удалось отправить форму.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={submit} aria-busy={pending}>
      <fieldset disabled={pending}>
        <label>
          Электронная почта
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
          />
        </label>
        <label htmlFor="auth-password">Пароль</label>
        <div className={styles.password}>
          <input
            id="auth-password"
            name="password"
            type={visible ? 'text' : 'password'}
            autoComplete={register ? 'new-password' : 'current-password'}
            placeholder={register ? 'Не менее 8 символов' : 'Введите пароль'}
            minLength={register ? 8 : undefined}
            required
          />
          <button
            type="button"
            aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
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
        {register && (
          <label>
            Повторите пароль
            <input
              name="confirmation"
              type={visible ? 'text' : 'password'}
              autoComplete="new-password"
              required
            />
          </label>
        )}
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <button className={styles.submit} type="submit">
          <span aria-hidden="true">✦</span>{' '}
          {pending ? 'Подождите…' : register ? 'Создать аккаунт' : 'Войти'}
        </button>
      </fieldset>
    </form>
  )
}
