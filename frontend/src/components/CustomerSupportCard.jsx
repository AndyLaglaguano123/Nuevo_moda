import React, { useState } from 'react'
import { MessageCircleMore, Send, Sparkles } from 'lucide-react'

const dateText = (value) => value ? new Date(value).toLocaleString() : 'Sin fecha'

export default function CustomerSupportCard({ thread, messages, loading, sending, onSend }) {
  const [draft, setDraft] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    const cleanDraft = draft.trim()
    if (!cleanDraft) return

    await onSend(cleanDraft)
    setDraft('')
  }

  return (
    <section className="overflow-hidden rounded-[28px] border border-white/60 bg-white/84 p-4 shadow-[0_18px_48px_rgba(34,24,33,0.08)] sm:rounded-[32px] sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Soporte directo</p>
          <h2 className="headline mt-2 text-2xl font-bold text-[var(--ink)] sm:text-3xl">Chat con administracion</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Escribe aqui tus dudas sobre pagos, pedidos, tallas o disponibilidad y el admin te responde desde su panel.</p>
        </div>
        <div className="self-start rounded-full bg-[var(--accent-soft)] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)] sm:self-auto sm:text-xs">
          {thread?.status === 'open' ? 'Canal abierto' : 'Conversacion cerrada'}
        </div>
      </div>

      <div className="mt-5 rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] p-3 sm:mt-6 sm:rounded-[28px] sm:p-4">
        {loading ? (
          <div className="app-chat-shell flex items-center justify-center text-sm uppercase tracking-[0.22em] text-[var(--muted)]">
            Cargando conversacion
          </div>
        ) : (
          <div className="app-chat-shell flex flex-col">
            <div className="app-chat-scroll flex-1 space-y-3 overflow-y-auto pr-1">
              {(messages || []).map((entry) => {
                const fromCustomer = entry.sender_role === 'customer'
                const fromBot = entry.sender_role === 'bot'
                return (
                  <div key={entry.id} className={`flex ${fromCustomer ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[88%] rounded-[20px] px-4 py-3 text-sm shadow-sm sm:max-w-[82%] sm:rounded-[24px] ${fromCustomer ? 'bg-[var(--ink)] text-white' : fromBot ? 'border border-[var(--accent-soft)] bg-[#fff2f7] text-[var(--ink)]' : 'border border-[var(--line)] bg-white text-[var(--ink)]'}`}>
                      <p className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${fromCustomer ? 'text-white/72' : 'text-[var(--muted)]'}`}>
                        {entry.sender_name}
                      </p>
                      <p className="mt-2 whitespace-pre-wrap leading-6">{entry.message}</p>
                      <p className={`mt-2 text-[11px] ${fromCustomer ? 'text-white/70' : 'text-[var(--muted)]'}`}>{dateText(entry.created_at)}</p>
                    </div>
                  </div>
                )
              })}

              {(!messages || messages.length === 0) ? (
                <div className="flex h-full items-center justify-center rounded-[24px] border border-dashed border-[var(--line)] bg-white px-5 text-center text-sm leading-6 text-[var(--muted)]">
                  Tu conversacion aparecera aqui cuando escribas el primer mensaje.
                </div>
              ) : null}
            </div>

            <form onSubmit={handleSubmit} className="app-chat-composer mt-4 rounded-[20px] border border-[var(--line)] bg-white p-3 sm:rounded-[24px]">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Escribe tu mensaje para el admin..."
                className="h-24 w-full resize-none border-none bg-transparent px-2 py-2 text-sm outline-none sm:h-28"
              />
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[var(--muted)] sm:text-xs">
                  <MessageCircleMore size={14} />
                  Respuesta dentro del panel administrativo
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-deep)] disabled:opacity-70 sm:w-auto"
                >
                  {sending ? <Sparkles size={16} className="animate-pulse" /> : <Send size={16} />}
                  {sending ? 'Enviando...' : 'Enviar mensaje'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  )
}
