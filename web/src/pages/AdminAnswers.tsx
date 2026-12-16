import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { englishText, QUESTIONS, type Answers, type Question } from '../lib/questions'

// Admin "What people told us" tab: counts of the short answers (migration 0007).
// English only: used by the AgriLoop team. Only counts are shown, never who said what.

type Group = { key: 'farmer' | 'processor' | 'enterprise'; title: string; answered: Answers[]; skipped: number; notAsked: number }

const isEmpty = (a: Answers | null) => !a || Object.keys(a).length === 0

export default function AnswersSummary() {
  const [groups, setGroups] = useState<Group[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      supabase.from('farmers').select('farmer_id, answers'),
      supabase.from('profiles').select('role, requested_role, farmer_id, answers'),
    ]).then(([f, p]) => {
      if (f.error || p.error) return setError((f.error ?? p.error)!.message)
      const make = (key: Group['key'], title: string, list: (Answers | null)[]): Group => ({
        key, title,
        answered: list.filter((a): a is Answers => !isEmpty(a)),
        skipped: list.filter((a) => a && Object.keys(a).length === 0).length,
        notAsked: list.filter((a) => a == null).length,
      })
      const profiles = (p.data ?? []) as { role: string | null; requested_role: string; farmer_id: string | null; answers: Answers | null }[]
      const roleOf = (x: (typeof profiles)[number]) => x.role ?? x.requested_role
      // Farmers added by the team answer on their farmer record; farmers who signed up themselves answer on their profile.
      const farmerAnswers = [
        ...((f.data ?? []) as { answers: Answers | null }[]).map((r) => r.answers),
        ...profiles.filter((x) => roleOf(x) === 'farmer' && !x.farmer_id).map((x) => x.answers),
      ]
      setGroups([
        make('farmer', 'Farmers', farmerAnswers),
        make('processor', 'Factories / processors', profiles.filter((x) => roleOf(x) === 'processor').map((x) => x.answers)),
        make('enterprise', 'Companies', profiles.filter((x) => roleOf(x) === 'enterprise').map((x) => x.answers)),
      ])
    })
  }, [])

  if (error) return <p className="mt-4 text-sm text-red-700">Could not load answers: {error}</p>
  if (!groups) return <p className="mt-4 text-sm text-leaf-900/70">Loading…</p>

  return (
    <div className="mt-4 space-y-6">
      <p className="max-w-3xl text-sm text-leaf-900/75">
        Counts of the short tap-to-choose answers from sign-up, the “Help us” card and the Add farmer form.
        Each bar shows how many people chose that answer, out of everyone who answered that question.
        Some questions allow several answers, so those bars can add up to more than 100%.
      </p>
      {groups.map((g) => (
        <section key={g.key} className="rounded-2xl border border-leaf-600/20 bg-white p-5">
          <h3 className="text-lg font-bold text-leaf-900">{g.title}</h3>
          <p className="mb-4 text-sm text-leaf-900/70">
            {g.answered.length} answered · {g.skipped} skipped · {g.notAsked} not asked yet
          </p>
          {g.answered.length === 0
            ? <p className="text-sm text-leaf-900/60">No answers yet.</p>
            : <div className="grid gap-6 md:grid-cols-2">{QUESTIONS[g.key].map((q) => <QuestionBars key={q.key} q={q} answers={g.answered} />)}</div>}
        </section>
      ))}
    </div>
  )
}

function QuestionBars({ q, answers }: { q: Question; answers: Answers[] }) {
  const said = answers.map((a) => a[q.key]).filter((v) => (Array.isArray(v) ? v.length > 0 : !!v))
  const n = said.length
  const count = (opt: string) => said.filter((v) => (Array.isArray(v) ? v.includes(opt) : v === opt)).length
  const rows = q.options.map((opt) => ({ opt, c: count(opt) })).sort((a, b) => b.c - a.c)
  return (
    <div>
      <p className="text-sm font-semibold text-leaf-900">{englishText(`labels.${q.key}`)}</p>
      <p className="mb-2 text-xs text-leaf-900/60">{n} answered{q.multi ? ' · several answers allowed' : ''}</p>
      <ul className="space-y-1.5">
        {rows.map(({ opt, c }) => {
          const pct = n ? Math.round((c / n) * 100) : 0
          const label = englishText(`options.${q.key}.${opt}`)
          return (
            <li key={opt} title={`${label}: ${c} of ${n} (${pct}%)`} className="grid grid-cols-[minmax(0,10rem)_1fr_4.5rem] items-center gap-2 text-xs">
              <span className="truncate text-leaf-900/85">{label}</span>
              <span className="h-3 rounded-r bg-leaf-600/10">
                {c > 0 && <span className="block h-3 rounded-r bg-leaf-600" style={{ width: `${Math.max(pct, 2)}%` }} />}
              </span>
              <span className="text-right tabular-nums text-leaf-900/80">{c} · {pct}%</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
