import { PasswordField } from './PasswordField'
import { useState, useRef, useEffect, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useClient } from '../../bindings/learning'
import type { AuthMode } from '../../services/auth'
import styles from './AuthForm.module.css'

export function AuthForm({ mode }: { mode: AuthMode }) {
  const client = useClient()
  const job = useRef<AbortController | null>(null)
  useEffect(() => () => job.current?.abort(), [mode])
  const navigate = useNavigate()
  const register = mode === 'register'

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
      const request = new AbortController()
      job.current = request
      const outcome = await client.authenticate(mode, email, password, request.signal)
      if (request.signal.aborted) return
      if (outcome === 'verify') {
        void navigate('/verify-email', { replace: true, state: { email } })
        return
      }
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
        <PasswordField
          name="password"
          label="Пароль"
          current={!register}
          placeholder={register ? 'Не менее 8 символов' : 'Введите пароль'}
        />
        {register ? (
          <PasswordField name="confirmation" label="Повторите пароль" />
        ) : (
          <Link className={styles.forgot} to="/forgot-password">
            Забыли пароль?
          </Link>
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
