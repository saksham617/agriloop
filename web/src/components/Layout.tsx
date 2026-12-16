import { NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '../i18n'
import { useAuth } from '../lib/auth'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-lg text-sm font-medium ${isActive ? 'bg-leaf-100 text-leaf-900' : 'text-leaf-900/80 hover:bg-leaf-50'}`

export function LanguagePicker() {
  const { i18n, t } = useTranslation()
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="sr-only">{t('footer.lang')}</span>
      <select
        value={i18n.language}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        className="rounded-lg border border-leaf-600/30 bg-white px-2 py-1.5"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
    </label>
  )
}

export default function Layout() {
  const { t } = useTranslation()
  const { session } = useAuth()
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-leaf-600/15">
        <div className="mx-auto max-w-6xl px-4 py-3 flex flex-wrap items-center gap-2">
          <NavLink to="/" className="mr-4 flex items-center gap-2 font-bold text-leaf-700 text-lg">
            <span aria-hidden className="inline-block h-7 w-7 rounded-full bg-leaf-600 text-white text-center leading-7">♻</span>
            AgriLoop
          </NavLink>
          <nav className="flex flex-wrap gap-1 flex-1">
            <NavLink to="/" end className={linkClass}>{t('nav.home')}</NavLink>
            <NavLink to="/guide" className={linkClass}>{t('nav.knowledge')}</NavLink>
            <NavLink to="/market" className={linkClass}>{t('match.market.nav')}</NavLink>
            <NavLink to="/news" className={linkClass}>{t('nav.news')}</NavLink>
            <NavLink to="/about" className={linkClass}>{t('nav.about')}</NavLink>
          </nav>
          <LanguagePicker />
          <NavLink to={session ? '/account' : '/login'} className="rounded-lg bg-leaf-600 px-4 py-2 text-sm font-semibold text-white hover:bg-leaf-700">
            {session ? t('auth.account') : t('nav.login')}
          </NavLink>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-leaf-600/15 bg-white py-6 text-center text-sm text-leaf-900/70">
        {t('footer.made')}
      </footer>
    </div>
  )
}
