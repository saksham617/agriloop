import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ask, type ChatTurn } from '../lib/assistant'

const SUGGESTIONS = [
  'Who buys paddy straw near Panipat?',
  'Areca sheath for sale',
  'How do I register?',
  'How do payments work?',
]

const GREETING = 'Namaste! 🌾 I am the AgriLoop Assistant. I can find crop waste or buyers near you, explain prices, and help you register, chat, make offers and pay. What do you need?'

// Renders **bold** and [label](/path) links; everything else is plain text.
function Rich({ text }: { text: string }) {
  const parts: ReactNode[] = []
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    if (m[1]) {
      const href = m[2]
      parts.push(href.startsWith('/')
        ? <Link key={i++} to={href} className="font-semibold text-leaf-700 underline decoration-leaf-600/40 underline-offset-2 hover:text-leaf-900">{m[1]}</Link>
        : <span key={i++} className="font-semibold">{m[1]}</span>)
    } else {
      parts.push(<strong key={i++}>{m[3]}</strong>)
    }
    last = re.lastIndex
  }
  if (last < text.length) parts.push(text.slice(last))
  return <span className="whitespace-pre-line">{parts}</span>
}

export default function Assistant() {
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState<ChatTurn[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<'ai' | 'offline' | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [turns, busy, open])
  useEffect(() => { if (open) inputRef.current?.focus() }, [open])

  async function send(text: string) {
    const msg = text.trim()
    if (!msg || busy) return
    const next: ChatTurn[] = [...turns, { role: 'user', content: msg }]
    setTurns(next)
    setDraft('')
    setBusy(true)
    const reply = await ask(next)
    setMode(reply.mode)
    setTurns([...next, { role: 'assistant', content: reply.text }])
    setBusy(false)
  }

  return (
    <>
      {open && (
        <section
          aria-label="AgriLoop Assistant"
          className="fixed bottom-24 right-4 z-40 flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-leaf-600/20 bg-white shadow-2xl shadow-leaf-900/20"
        >
          <header className="flex items-center gap-3 bg-gradient-to-r from-leaf-700 to-leaf-600 px-4 py-3 text-white">
            <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-lg">✨</span>
            <div className="flex-1">
              <p className="font-semibold leading-tight">AgriLoop Assistant</p>
              <p className="text-xs text-white/80">
                {mode === 'offline' ? 'Quick-answer mode · live listings' : 'AI help with listings, prices and deals'}
              </p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-lg px-2 py-1 text-xl leading-none hover:bg-white/15">×</button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-leaf-50/60 px-4 py-4 text-sm">
            <Bubble who="assistant"><Rich text={GREETING} /></Bubble>
            {turns.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-leaf-600/30 bg-white px-3 py-1.5 text-xs font-medium text-leaf-800 hover:bg-leaf-100">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {turns.map((t, i) => (
              <Bubble key={i} who={t.role}>{t.role === 'assistant' ? <Rich text={t.content} /> : t.content}</Bubble>
            ))}
            {busy && (
              <Bubble who="assistant">
                <span className="inline-flex gap-1" aria-label="Thinking">
                  <Dot d="0ms" /><Dot d="150ms" /><Dot d="300ms" />
                </span>
              </Bubble>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(draft) }}
            className="flex gap-2 border-t border-leaf-600/15 bg-white p-3"
          >
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={500}
              placeholder="Ask about crops, buyers, prices…"
              className="flex-1 rounded-xl border border-leaf-600/25 bg-white px-3 py-2 text-sm outline-none focus:border-leaf-600 focus:ring-2 focus:ring-leaf-600/20"
            />
            <button disabled={busy || !draft.trim()} className="rounded-xl bg-leaf-600 px-4 py-2 text-sm font-semibold text-white hover:bg-leaf-700 disabled:opacity-50">
              Send
            </button>
          </form>
          <p className="bg-white px-3 pb-2 text-center text-[10px] text-leaf-900/50">Answers can be wrong. Never share passwords, OTPs or bank details.</p>
        </section>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? 'Close AgriLoop Assistant' : 'Open AgriLoop Assistant'}
        className="fixed bottom-5 right-4 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-leaf-700 to-leaf-600 py-3 pl-4 pr-5 font-semibold text-white shadow-xl shadow-leaf-900/30 transition hover:scale-[1.03] hover:shadow-2xl"
      >
        <span aria-hidden className="text-lg">{open ? '×' : '✨'}</span>
        <span className="text-sm">{open ? 'Close' : 'Ask AgriLoop AI'}</span>
      </button>
    </>
  )
}

function Bubble({ who, children }: { who: 'user' | 'assistant'; children: ReactNode }) {
  return (
    <div className={`flex ${who === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div className={who === 'user'
        ? 'max-w-[85%] rounded-2xl rounded-br-md bg-leaf-600 px-3.5 py-2 text-white'
        : 'max-w-[90%] rounded-2xl rounded-bl-md border border-leaf-600/10 bg-white px-3.5 py-2 text-leaf-900 shadow-sm'}
      >
        {children}
      </div>
    </div>
  )
}

function Dot({ d }: { d: string }) {
  return <span className="h-2 w-2 animate-bounce rounded-full bg-leaf-600/60" style={{ animationDelay: d }} />
}
