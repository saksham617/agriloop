import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Section } from '../components/Bits'

export function About() {
  const { t } = useTranslation()
  return (
    <Section title={t('about.title')}>
      <div className="max-w-2xl space-y-4 text-lg text-leaf-900/85">
        <p>{t('about.p1')}</p><p>{t('about.p2')}</p><p>{t('about.p3')}</p>
      </div>
    </Section>
  )
}

// Placeholder until Phase B (real accounts with Supabase).
export function Login() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const role = params.get('role')
  const roles = [
    { key: 'farmer' },
    { key: 'processor' },
    { key: 'enterprise' },
  ]
  return (
    <Section title={t('login.title')} intro={t('login.soon')}>
      <div className="grid max-w-3xl gap-3 sm:grid-cols-3">
        {roles.map((r) => (
          <div
            key={r.key}
            className={`rounded-2xl border-2 bg-white p-5 text-center ${role === r.key || (role === 'buyer' && r.key !== 'farmer') ? 'border-leaf-600' : 'border-leaf-600/15'}`}
          >
            <p className="font-semibold text-leaf-900">{t(`login.${r.key}`)}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-leaf-900/70">{t('login.contact')} <Link to="/about" className="underline">{t('nav.about')}</Link></p>
    </Section>
  )
}
