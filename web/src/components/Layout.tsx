import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '../i18n'
import { useAuth } from '../lib/auth'
import { useUnreadCount } from '../pages/Messages'
import Assistant from './Assistant'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-leaf-100 text-leaf-900 font-semibold' : 'text-leaf-900/75 hover:bg-leaf-50 hover:text-leaf-900'}`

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
  const { session, profile } = useAuth()
  const unread = useUnreadCount()
  const active = session && profile?.status === 'approved'
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setMenuOpen(false) }, [pathname])

  const links = (
    <>
      <NavLink to="/" end className={linkClass}>{t('nav.home')}</NavLink>
      <NavLink to="/browse" className={linkClass}>{t('shop.nav.browse')}</NavLink>
      <NavLink to="/market" className={linkClass}>{t('shop.nav.prices')}</NavLink>
      <NavLink to="/impact" className={linkClass}>🌱 Impact</NavLink>
      {active && (
        <>
          <NavLink to="/messages" className={linkClass}>
            {t('shop.nav.messages')}
            {unread > 0 && <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{unread}</span>}
          </NavLink>
          <NavLink to="/orders" className={linkClass}>{t('shop.nav.orders')}</NavLink>
        </>
      )}
      <NavLink to="/guide" className={linkClass}>{t('nav.knowledge')}</NavLink>
      <NavLink to="/news" className={linkClass}>{t('nav.news')}</NavLink>
      <NavLink to="/about" className={linkClass}>{t('nav.about')}</NavLink>
    </>
  )

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-leaf-600/10 bg-white/85 shadow-sm shadow-leaf-900/5 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5">
          <NavLink to="/" className="mr-3 flex items-center gap-2 text-lg font-extrabold tracking-tight text-leaf-800">
            <span aria-hidden className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-leaf-600 to-leaf-800 text-white shadow-md shadow-leaf-900/20">♻</span>
            Agri<span className="-ml-2 text-amber-600">Loop</span>
          </NavLink>
          <nav className="hidden flex-1 flex-wrap gap-0.5 lg:flex">{links}</nav>
          <div className="ml-auto flex items-center gap-2">
            {active && <NavLink to="/account#post" className="hidden rounded-xl bg-amber-400 px-3 py-2 text-sm font-bold text-amber-950 shadow-sm hover:bg-amber-300 sm:inline-block">+ {t('shop.nav.post')}</NavLink>}
            <div className="hidden sm:block"><LanguagePicker /></div>
            <NavLink to={session ? '/account' : '/login'} className="rounded-xl bg-leaf-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-leaf-700">
              {session ? t('auth.account') : t('nav.login')}
            </NavLink>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label="Menu"
              className="grid h-10 w-10 place-items-center rounded-xl border border-leaf-600/20 text-xl text-leaf-800 lg:hidden"
            >
              {menuOpen ? '×' : '☰'}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="border-t border-leaf-600/10 bg-white px-4 py-3 lg:hidden">
            <nav className="flex flex-col gap-1">{links}</nav>
            <div className="mt-3 flex items-center gap-3">
              {active && <NavLink to="/account#post" className="rounded-xl bg-amber-400 px-3 py-2 text-sm font-bold text-amber-950">+ {t('shop.nav.post')}</NavLink>}
              <LanguagePicker />
            </div>
          </div>
        )}
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="mt-12 bg-leaf-900 text-white/80">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 text-lg font-extrabold text-white">
              <span aria-hidden className="grid h-8 w-8 place-items-center rounded-xl bg-leaf-600">♻</span> AgriLoop
            </p>
            <p className="mt-3 text-sm">Turning crop waste into income for farmers and raw material for factories.</p>
          </div>
          <div className="text-sm">
            <p className="font-semibold text-white">Marketplace</p>
            <ul className="mt-2 space-y-1.5">
              <li><NavLink to="/browse" className="hover:text-white">{t('shop.nav.browse')}</NavLink></li>
              <li><NavLink to="/market" className="hover:text-white">{t('shop.nav.prices')}</NavLink></li>
              <li><NavLink to="/signup" className="hover:text-white">Register free</NavLink></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="font-semibold text-white">Learn</p>
            <ul className="mt-2 space-y-1.5">
              <li><NavLink to="/guide" className="hover:text-white">{t('nav.knowledge')}</NavLink></li>
              <li><NavLink to="/news" className="hover:text-white">{t('nav.news')}</NavLink></li>
              <li><NavLink to="/about" className="hover:text-white">{t('nav.about')}</NavLink></li>
            </ul>
          </div>
        </div>
        <p className="border-t border-white/10 py-4 text-center text-xs text-white/60">{t('footer.made')}</p>
      </footer>
      <Assistant />
    </div>
  )
}
