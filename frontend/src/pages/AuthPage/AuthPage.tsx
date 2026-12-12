import { motionEnabled } from '../../services/preferences'
import { Mascot } from '../../shared/ui/Mascot/Mascot'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AuthForm } from '../../features/auth/AuthForm'
import type { AuthMode } from '../../services/auth'
import { AuthBackdrop } from './AuthBackdrop'
import styles from './AuthPage.module.css'

const assets = import.meta.env.BASE_URL

export default function AuthPage({ mode }: { mode: AuthMode }) {
  const [privateInput, setPrivateInput] = useState(false)
  return (
    <main className={styles.page}>
      <AuthBackdrop />
      <header className={styles.brand}>
        <span className={styles.brandSeal}>
          <img src={assets + 'logo.svg'} width="34" height="44" alt="" />
        </span>
        <span className={styles.wordmark}>
          Magic <em>Learn</em>
        </span>
      </header>
      <div className={styles.layout}>
        <section className={styles.hero} aria-label="О Magic Learn">
          <div className={styles.mascot}>
            <Mascot
              motion={motionEnabled()}
              interactive
              className={styles.fox}
              state={privateInput ? 'sleeping' : 'idle'}
            />
          </div>
          <p>Изучайте Python в мире магии</p>
          <span>Игровая подготовка к заданию № 27 ЕГЭ</span>
        </section>
        <section
          onFocus={(event) =>
            setPrivateInput(
              event.target instanceof HTMLInputElement &&
                ['password', 'confirmation'].includes(event.target.name),
            )
          }
          onBlur={() => setPrivateInput(false)}
          className={styles.panel}
          aria-labelledby="auth-title"
        >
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
          <AuthForm key={mode} mode={mode} />
          <Link className={styles.guest} to="/courses">
            Выбрать курс без аккаунта <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </main>
  )
}
