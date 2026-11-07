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
