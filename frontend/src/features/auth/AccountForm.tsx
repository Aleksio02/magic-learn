import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useClient, useSession } from '../../bindings/learning'
import type { AccountAction } from '../../services/contracts/account'
import { PasswordField } from './PasswordField'
import base from './AuthForm.module.css'
import styles from './AccountForm.module.css'

export type AccountMode = 'forgot' | 'verify' | 'change'
type Step = 'email' | 'code' | 'password' | 'done'
const titles = {
  forgot: ['Восстановление пароля', 'Новый пароль', 'Пароль обновлён'],
  verify: ['Подтверждение почты', 'Проверьте почту', 'Почта подтверждена'],
  change: ['Смена пароля', 'Смена пароля', 'Пароль изменён'],
}

function Seal({ step, verify }: { step: Step; verify: boolean }) {
  return (
    <div className={styles.seal} aria-hidden="true">
      <svg
        viewBox="0 0 80 80"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="40" cy="40" r="36" opacity=".35" strokeDasharray="2 6" />
        <path d="M40 1l4 5-4 5-4-5zM40 69l4 5-4 5-4-5z" fill="currentColor" />
        <g strokeWidth="3">
          {step === 'done' ? (
            <path className={styles.tick} d="M22 40l12 12 23-25" />
          ) : step === 'email' || verify ? (
            <path d="M21 27h38v26H21zM21 28l19 14 19-14M22 52l12-14m12 0 12 14" />
          ) : (
            <path d="M23 45a11 11 0 1 0 15-15 11 11 0 0 0-15 15ZM43 35l15-15m-5 5 7 7m-13-1 5 5M30 43l1-1" />
          )}
        </g>
      </svg>
    </div>
  )
}

export function AccountForm({
  mode,
  onCelebrate,
}: {
  mode: AccountMode
  onCelebrate: () => void
}) {
  const { account } = useClient()
  const session = useSession()
  const location = useLocation()
  const verify = mode === 'verify'
  const change = mode === 'change'
  const preview = account.mode === 'preview'
  const incoming =
    verify && typeof location.state?.email === 'string' ? location.state.email : ''
  const [email, setEmail] = useState<string>(incoming)
  const [step, setStep] = useState<Step>(change ? 'password' : incoming ? 'code' : 'email')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)
  const [wait, setWait] = useState(incoming ? 30 : 0)
  const codeInput = useRef<HTMLInputElement>(null)
  const job = useRef<AbortController | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const disabled = account.mode === 'disabled'
  const needsLogin = change && !preview && session.mode !== 'account'
  const back = change && !needsLogin ? '/profile' : '/login'
  const done = step === 'done'
  const title = titles[mode][done ? 2 : step === 'email' ? 0 : 1]
  useEffect(() => () => job.current?.abort(), [])
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [step])
  useEffect(() => {
    if (wait === 0 || done) return
    const timer = setTimeout(() => setWait((v) => v - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait, done])

  async function send(action: AccountAction) {
    if (job.current) return
    const controller = new AbortController()
    job.current = controller
    setPending(true)
    setError('')
    setSent(false)
    try {
      await account.submit(action, controller.signal)
      if (controller.signal.aborted) return
      if (action.kind === 'requestReset' || action.kind === 'requestVerification') {
        if (codeInput.current) codeInput.current.value = ''
        setSent(step === 'code')
        setEmail(action.email)
        setWait(30)
        setStep('code')
      } else {
        setStep('done')
        onCelebrate()
      }
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof TypeError
            ? 'Нет связи с сервером. Попробуйте ещё раз.'
            : e instanceof Error
              ? e.message
              : 'Не удалось выполнить запрос.',
        )
    } finally {
      job.current = null
      if (!controller.signal.aborted) setPending(false)
    }
  }
  function request(address: string) {
    if (wait > 0 && address.toLowerCase() === email.toLowerCase()) {
      setError('')
      setStep('code')
      return
    }
    return send({ kind: verify ? 'requestVerification' : 'requestReset', email: address })
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || disabled || needsLogin || done) return
    setSent(false)
    const fields = new FormData(event.currentTarget)
    const read = (key: string) => String(fields.get(key) ?? '')
    if (step === 'email') return void request(read('email').trim())
    const code = read('code')
    if (verify) return void send({ kind: 'verify', email, code })
    const newPassword = read('password')
    if (newPassword !== read('confirmation')) return setError('Пароли не совпадают.')
    const currentPassword = read('currentPassword')
    if (change && newPassword === currentPassword)
      return setError('Новый пароль должен отличаться от текущего.')
    void send(
      change
        ? { kind: 'change', newPassword, currentPassword }
        : { kind: 'reset', email, code, newPassword },
    )
  }

  return (
    <div key={step} className={styles.body}>
      <Seal step={step} verify={verify} />
      <h1 id="auth-title" tabIndex={-1} ref={heading}>
        {done && preview ? 'Демонстрация завершена' : title}
      </h1>
      {done ? (
        <div className={styles.done}>
          <p role="status">
            {preview
              ? 'Это был пробный сценарий. Данные аккаунта не изменились.'
              : change
                ? 'Используйте новый пароль при следующем входе.'
                : verify
                  ? 'Теперь можно войти в Magic Learn.'
                  : 'Теперь можно войти с новым паролем.'}
          </p>
          <Link className={base.submit} to={back} replace>
            {change ? 'Вернуться в профиль' : 'Перейти ко входу'}
          </Link>
        </div>
      ) : (
        <>
          {disabled || needsLogin ? (
            <p className={styles.note}>
              {disabled
                ? 'Сервер аккаунтов пока не подключён.'
                : 'Для смены пароля войдите в аккаунт.'}
            </p>
          ) : (
            <>
              <p className={styles.note}>
                {step === 'email' ? (
                  verify ? (
                    'Укажите почту, которую использовали при регистрации.'
                  ) : (
                    'Введите почту аккаунта, чтобы получить код для сброса пароля.'
                  )
                ) : change ? (
                  'Введите текущий пароль и придумайте новый.'
                ) : (
                  <>
                    Введите шестизначный код из письма на <b>{email}</b>.
                  </>
                )}
              </p>
              {preview && (
                <p className={styles.demo}>
                  {step === 'code'
                    ? 'Демо · Код 123456. Письмо не отправляется.'
                    : change
                      ? 'Демо · Используйте только вымышленные пароли.'
                      : 'Демо · Письмо не отправляется.'}
                </p>
              )}
              <form className={base.form} onSubmit={submit} aria-busy={pending}>
                <fieldset disabled={pending}>
                  {step === 'email' && (
                    <label>
                      Электронная почта
                      <input
                        type="email"
                        name="email"
                        required
                        autoComplete="email"
                        defaultValue={email}
                        placeholder="name@example.com"
                      />
                    </label>
                  )}
                  {step === 'code' && (
                    <label>
                      Код из письма
                      <input
                        ref={codeInput}
                        className={styles.code}
                        name="code"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        maxLength={6}
                        required
                        autoComplete="one-time-code"
                        placeholder="······"
                      />
                    </label>
                  )}
                  {change && (
                    <PasswordField name="currentPassword" label="Текущий пароль" current />
                  )}
                  {!verify && step !== 'email' && (
                    <>
                      <PasswordField
                        name="password"
                        label="Новый пароль"
                        placeholder="Не менее 8 символов"
                      />
                      <PasswordField name="confirmation" label="Повторите новый пароль" />
                    </>
                  )}
                  {error && (
                    <p role="alert" className={base.error}>
                      {error}
                    </p>
                  )}
                  {sent && (
                    <p role="status">
                      {preview
                        ? 'Повторная отправка проверена.'
                        : 'Запрос на новый код отправлен.'}
                    </p>
                  )}
                  <button type="submit" className={base.submit}>
                    <span aria-hidden="true">✦</span>
                    {pending
                      ? 'Подождите…'
                      : step === 'email'
                        ? 'Получить код'
                        : verify
                          ? 'Подтвердить почту'
                          : 'Сохранить пароль'}
                  </button>
                </fieldset>
              </form>
              {step === 'code' && (
                <div className={styles.links}>
                  <button disabled={pending || wait > 0} onClick={() => void request(email)}>
                    {wait ? 'Повторить через ' + wait + ' с' : 'Отправить код ещё раз'}
                  </button>
                  <button
                    disabled={pending}
                    onClick={() => {
                      setError('')
                      setSent(false)
                      setStep('email')
                    }}
                  >
                    Изменить почту
                  </button>
                </div>
              )}
            </>
          )}
          <Link className={styles.back} to={back}>
            ← {back === '/login' ? 'Вернуться ко входу' : 'Вернуться в профиль'}
          </Link>
        </>
      )}
    </div>
  )
}
