import AxeBuilder from '@axe-core/playwright'
import { test, expect, button, skipTour } from './fixtures'

const screens = {
  login: '/login',
  register: '/register',
  forgot: '/forgot-password',
  verify: '/verify-email',
  change: '/change-password',
  courses: '/courses',
  map: '/map',
  profile: '/profile',
  atlas: '/atlas',
  grimoire: '/grimoire',
  rescue: '/task/1',
  editor: '/task/2',
  sound: '/settings',
  screen: '/settings?tab=screen',
  alerts: '/settings?tab=alerts',
  lumi: '/settings?tab=lumi',
  account: '/settings?tab=account',
  calendar: '/profile',
  reviews: '/profile',
  awards: '/profile',
  stats: '/map',
  trophies: '/map',
  quick: '/map',
  onboarding: '/courses',
  mission: '/map',
  offline: '/status/offline',
  loading: '/status/loading',
  error: '/status/error',
  locked: '/locked',
  missing: '/missing-page',
  mascot: '/mascot',
  notifications: '/notifications',
}

test.use({ reducedMotion: 'reduce', timezoneId: 'Europe/Moscow' })
for (const [name, path] of Object.entries(screens)) {
  test(name, async ({ page }, info) => {
    test.skip(
      name === 'calendar' && !info.project.use.isMobile,
      'На компьютере календарь входит в обзор профиля',
    )
    // Фиксируем календарь и расположение случайных частиц только в браузере теста.
    await page.clock.setFixedTime(new Date('2026-03-10T12:00:00Z'))
    await page.addInitScript((screen) => {
      if (screen === 'editor') sessionStorage.setItem('workspace.demo', '1')
      if (screen === 'change') sessionStorage.setItem('workspace.account', 'test')
      let seed = 42
      Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    }, name)
    await page.goto(path)
    const main = page.locator('main')
    await (
      name === 'loading' ? main : main.filter({ hasNotText: 'Открываем портал…' })
    ).waitFor()
    if (name === 'courses') await skipTour(page)
    if (name === 'calendar') await button(page, 'Дни').click()
    if (name === 'reviews') await button(page, /^Повтор(ы|ение)$/).click()
    if (name === 'awards') await button(page, /^(Награды|Достижения)$/).click()
    if (name === 'stats') await button(page, 'Статистика').click()
    if (name === 'trophies') await button(page, 'Достижения').click()
    if (name === 'quick') await button(page, 'Настройки').click()
    if (name === 'mission') await button(page, 'Уровень 1, текущий').click()
    if (['onboarding', 'offline', 'mission'].includes(name))
      await page.getByRole('dialog').waitFor()
    if (name === 'editor' || name === 'rescue') await page.locator('textarea').waitFor()
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        [...document.images]
          .filter((img) => img.loading !== 'lazy' && img.currentSrc)
          .map((img) => img.decode()),
      )
    })
    const { violations } = await new AxeBuilder({ page }).analyze()
    if (violations.length) {
      await info.attach('axe.json', {
        body: JSON.stringify(violations, null, 2),
        contentType: 'application/json',
      })
    }
    expect
      .soft(
        violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      )
      .toEqual([])
    await expect(page).toHaveScreenshot(name + '.png', {
      animations: 'disabled',
      scale: 'css',
      maxDiffPixelRatio: 0.001,
      fullPage: true,
    })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(1)
  })
}
