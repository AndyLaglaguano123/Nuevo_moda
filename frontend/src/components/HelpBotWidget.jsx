import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { supportService } from '../services/api'
import { useAuth } from '../context/AuthContext'

const initialMessages = [
  {
    id: 'welcome-bot',
    role: 'bot',
    message: 'Hola, soy el bot de ayuda de Moda Engell. Puedo orientarte sobre envios, pagos, tallas y soporte.',
    actions: ['Preguntar por envios', 'Consultar pagos', 'Hablar con admin'],
  }
]

export default function HelpBotWidget() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState(initialMessages)
  const [sending, setSending] = useState(false)

  const supportHref = user?.role === 'admin' ? '/admin?tab=support' : user ? '/account?tab=support' : '/login'

  const askBot = async (rawText) => {
    const text = String(rawText || '').trim()
    if (!text) return

    setMessages((current) => [
      ...current,
      { id: `user-${Date.now()}`, role: 'user', message: text, actions: [] }
    ])
    setDraft('')
    setSending(true)

    try {
      const response = await supportService.askBot(text)
      setMessages((current) => [
        ...current,
        {
          id: `bot-${Date.now()}`,
          role: 'bot',
          message: response.data?.reply || 'No pude responder esa consulta ahora.',
          actions: response.data?.suggested_actions || []
        }
      ])
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: `bot-${Date.now()}`,
          role: 'bot',
          message: 'No pude responder en este momento. Si lo prefieres, abre el chat con administracion desde tu panel.',
          actions: ['Hablar con admin']
        }
      ])
    } finally {
      setSending(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    await askBot(draft)
  }

  return (
    <div className="fixed bottom-3 left-2 right-2 z-50 flex flex-col items-end sm:bottom-5 sm:left-auto sm:right-5">
      {open ? (
        <div className="mb-3 w-full max-w-[380px] overflow-hidden rounded-[28px] border border-white/60 bg-white/92 shadow-[0_24px_60px_rgba(34,24,33,0.18)] backdrop-blur sm:rounded-[30px]">
          <div className="fashion-dark flex items-center justify-between px-5 py-4 text-white">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-white/70">Ayuda rapida</p>
              <p className="mt-1 font-bold">Bot Moda Engell</p>
            </div>
            <button onClick={() => setOpen(false)} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
              <X size={18} />
            </button>
          </div>

          <div className="space-y-3 bg-[linear-gradient(180deg,#fff9fb,#fff)] p-4">
            <div className="max-h-[46dvh] space-y-3 overflow-y-auto pr-1 sm:max-h-[340px]">
              {messages.map((entry) => (
                <div key={entry.id} className={`flex ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-[22px] px-4 py-3 text-sm ${entry.role === 'user' ? 'bg-[var(--ink)] text-white' : 'border border-[var(--accent-soft)] bg-white text-[var(--ink)]'}`}>
                    <p className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${entry.role === 'user' ? 'text-white/72' : 'text-[var(--muted)]'}`}>
                      {entry.role === 'user' ? 'Tu' : 'Bot'}
                    </p>
                    <p className="mt-2 leading-6">{entry.message}</p>
                    {entry.actions?.length ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {entry.actions.map((action) => (
                          action === 'Hablar con admin' ? (
                            <Link key={action} to={supportHref} className="rounded-full border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink)]">
                              {user ? 'Abrir soporte' : 'Inicia sesion para soporte'}
                            </Link>
                          ) : (
                            <button
                              key={action}
                              onClick={() => askBot(action)}
                              className="rounded-full border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink)]"
                            >
                              {action}
                            </button>
                          )
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="rounded-[24px] border border-[var(--line)] bg-white p-3">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Pregunta algo sobre la tienda..."
                className="h-20 w-full resize-none border-none bg-transparent px-2 py-2 text-sm outline-none sm:h-24"
              />
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link to={supportHref} className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)] sm:text-xs">
                  {user ? 'Ir al soporte humano' : 'Inicia sesion para escribir al admin'}
                </Link>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--brand-deep)] disabled:opacity-70 sm:w-auto"
                >
                  {sending ? <Sparkles size={15} className="animate-pulse" /> : <Send size={15} />}
                  {sending ? 'Enviando...' : 'Preguntar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <button
        onClick={() => setOpen((current) => !current)}
        className="mt-3 inline-flex items-center gap-3 rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(21,21,21,0.28)] transition hover:bg-[var(--brand-deep)]"
      >
        {open ? <X size={18} /> : <Bot size={18} />}
        {open ? 'Cerrar ayuda' : 'Bot de ayuda'}
        {!open ? <MessageCircle size={16} /> : null}
      </button>
    </div>
  )
}
