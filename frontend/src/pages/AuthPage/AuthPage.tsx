import { AccountForm, type AccountMode } from '../../features/auth/AccountForm'
import { useClient } from '../../bindings/learning'
import { motionEnabled } from '../../services/preferences'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AuthForm } from '../../features/auth/AuthForm'
import type { AuthMode } from '../../services/auth'
import { AuthMusic } from './AuthMusic'
import { AuthBackdrop } from './AuthBackdrop'
import styles from './AuthPage.module.css'

const assets = import.meta.env.BASE_URL

export default function AuthPage({ mode }: { mode: AuthMode | AccountMode }) {
  const [celebrate, setCelebrate] = useState(false)
  const { leaveAccount } = useClient()
  const [privateInput, setPrivateInput] = useState(false)
  return (
    <main className={styles.page} data-motion={motionEnabled()}>
      <AuthBackdrop />
      <header className={styles.brand}>
        <span className={styles.brandSeal}>
          <img src={assets + 'logo.svg'} width="48" height="48" alt="" />
        </span>
        <span className={styles.wordmark}>
          Magic <em>Learn</em>
        </span>
        <AuthMusic />
      </header>
      <div className={styles.layout}>
        <section className={styles.hero} aria-label="Люми">
          <div className={styles.mascot}>
            <Mascot
              motion={motionEnabled()}
              interactive
              className={styles.fox}
              state={celebrate ? 'celebration' : privateInput ? 'sleeping' : 'idle'}
            />
          </div>
        </section>
        <section
          onFocus={(event) =>
            setPrivateInput(
              event.target instanceof HTMLInputElement &&
                ['password', 'confirmation', 'currentPassword'].includes(event.target.name),
            )
          }
          onBlur={() => setPrivateInput(false)}
          className={styles.panel}
          aria-labelledby="auth-title"
        >
          {mode === 'login' || mode === 'register' ? (
            <>
              <div className={styles.ornament} aria-hidden="true">
                ✦
              </div>
              <h1 id="auth-title">
                {mode === 'login' ? 'Вход в Magic Learn' : 'Создание аккаунта'}
              </h1>
              <nav className={styles.switch} aria-label="Авторизация">
                <NavLink to="/login" end>
                  Вход
                </NavLink>
                <NavLink to="/register" end>
                  Регистрация
                </NavLink>
              </nav>
              {!import.meta.env.VITE_API_URL?.trim() && (
                <p className={styles.notice}>
                  Сервер входа не подключён. Можно учиться без аккаунта.
                </p>
              )}
              <AuthForm key={mode} mode={mode} />
              <div className={styles.links}>
                {mode === 'register' && (
                  <Link className={styles.guest} to="/verify-email">
                    Подтвердить почту
                  </Link>
                )}
                <Link onClick={leaveAccount} className={styles.guest} to="/courses">
                  Выбрать курс без аккаунта <span aria-hidden="true">→</span>
                </Link>
              </div>
            </>
          ) : (
            <AccountForm key={mode} mode={mode} onCelebrate={() => setCelebrate(true)} />
          )}
        </section>
      </div>
    </main>
  )
}
