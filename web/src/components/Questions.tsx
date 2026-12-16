import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { useAuth, type Profile } from '../lib/auth'
import { cleanAnswers, QUESTIONS, type Answers, type Question } from '../lib/questions'

/** Big tap-to-choose buttons for a set of questions. Works with or without i18n (pass `text`). */
export function QuestionFields({ questions, value, onChange, text }: {
  questions: Question[]; value: Answers; onChange: (a: Answers) => void
  text?: (key: string) => string
}) {
  const { t } = useTranslation()
  const tx = text ?? ((k: string) => t(`q.${k}`))
  function tap(q: Question, opt: string) {
    const cur = value[q.key]
    if (q.multi) {
      const list = Array.isArray(cur) ? cur : []
      onChange({ ...value, [q.key]: list.includes(opt) ? list.filter((x) => x !== opt) : [...list, opt] })
    } else {
      onChange({ ...value, [q.key]: cur === opt ? '' : opt })
    }
  }
  return (
    <div className="space-y-4">
      {questions.map((q) => {
        const cur = value[q.key]
        return (
          <fieldset key={q.key}>
            <legend className="mb-2 text-sm font-medium text-leaf-900">
              {tx(`labels.${q.key}`)}
              {q.multi && <span className="ml-2 text-xs font-normal text-leaf-900/60">({tx('multiHint')})</span>}
            </legend>
            <div className="flex flex-wrap gap-2">
              {q.options.map((opt) => {
                const on = Array.isArray(cur) ? cur.includes(opt) : cur === opt
                return (
                  <button key={opt} type="button" aria-pressed={on} onClick={() => tap(q, opt)}
                    className={`rounded-full border-2 px-3 py-1.5 text-sm ${on ? 'border-leaf-600 bg-leaf-600 text-white' : 'border-leaf-600/25 bg-white text-leaf-900 hover:border-leaf-600/60'}`}>
                    {on && '✓ '}{tx(`options.${q.key}.${opt}`)}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )
      })}
    </div>
  )
}

/** "Help us – 1 minute" card for accounts that have never answered (answers is null). */
export function HelpUsCard({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  const { refresh } = useAuth()
  const [value, setValue] = useState<Answers>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const role = profile.role ?? profile.requested_role
  if (role !== 'farmer' && role !== 'processor' && role !== 'enterprise') return null
  if (profile.answers != null || profile.farmer_id) return null // farmers added by the team answer with the team

  async function save(answers: Answers) {
    setBusy(true)
    setError('')
    const { error } = await supabase.from('profiles').update({ answers }).eq('user_id', profile.user_id)
    setBusy(false)
    if (error) return setError(t('q.error'))
    setDone(true)
    await refresh()
  }

  if (done) return null
  return (
    <div className="mt-6 max-w-4xl rounded-2xl border-2 border-soil-600/30 bg-soil-50 p-6">
      <h2 className="text-lg font-bold text-leaf-900">{t('q.helpTitle')}</h2>
      <p className="mb-4 mt-1 text-sm text-leaf-900/80">{t('q.intro')}</p>
      <QuestionFields questions={QUESTIONS[role]} value={value} onChange={setValue} />
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      <div className="mt-5 flex gap-3">
        <button type="button" disabled={busy} onClick={() => save(cleanAnswers(value))}
          className="rounded-xl bg-leaf-600 px-5 py-2 font-semibold text-white hover:bg-leaf-700 disabled:opacity-50">
          {busy ? t('q.saving') : t('q.save')}
        </button>
        <button type="button" disabled={busy} onClick={() => save({})}
          className="rounded-xl border-2 border-leaf-600/40 px-5 py-2 font-semibold text-leaf-800 hover:bg-white disabled:opacity-50">
          {t('q.skip')}
        </button>
      </div>
    </div>
  )
}
