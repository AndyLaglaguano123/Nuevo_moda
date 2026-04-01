import React, { useEffect, useState } from 'react'
import { MessageSquareText, Send } from 'lucide-react'

const dateText = (value) => value ? new Date(value).toLocaleString() : 'Sin fecha'

export default function AdminSupportInbox({
  threads,
  selectedThreadId,
  onSelect,
  thread,
  messages,
  loading,
  sending,
  onSend,
}) {
  const [draft, setDraft] = useState('')

  useEffect(() => {
    setDraft('')
  }, [selectedThreadId])

  const handleSubmit = async (event) => {
    event.preventDefault()
    const cleanDraft = draft.trim()
    if (!cleanDraft || !selectedThreadId) return

    await onSend(cleanDraft)
    setDraft('')
  }

  return (
    <section className="overflow-hidden rounded-[28px] border border-white/60 bg-white/84 p-4 shadow-[0_18px_48px_rgba(34,24,33,0.08)] sm:rounded-[32px] sm:p-7">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Atencion al cliente</p>
          <h2 className="headline mt-2 text-2xl font-bold text-[var(--ink)] sm:text-3xl">Bandeja de conversaciones</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Desde aqui puedes responder dudas y pedidos de soporte enviados por los clientes.</p>
        </div>
        <div className="rounded-full bg-[var(--surface-strong)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
          {threads.length} conversaciones
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] p-3 sm:rounded-[28px]">
          <div className="max-h-[42dvh] space-y-3 overflow-y-auto xl:max-h-[min(72dvh,760px)]">
            {threads.map((entry) => (
              <button
                key={entry.id}
                onClick={() => onSelect(entry.id)}
                className={`w-full rounded-[20px] border px-4 py-4 text-left transition sm:rounded-[24px] ${selectedThreadId === entry.id ? 'border-[var(--ink)] bg-white shadow-sm' : 'border-transparent bg-white/75 hover:border-[var(--line)]'}`}
              >
                <div className="flex items-start gap-3">
                  {entry.customer_avatar_url ? (
                    <img src={entry.customer_avatar_url} alt={entry.customer_name} className="mt-1 h-11 w-11 rounded-full object-cover" />
                  ) : (
                    <div className="mt-1 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-soft)] text-sm font-extrabold text-[var(--accent)]">
                      {String(entry.customer_name || 'C').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-[var(--ink)]">{entry.customer_name}</p>
                    <p className="mt-1 truncate text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{entry.customer_email}</p>
                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--muted)]">{entry.last_message || 'Sin mensajes recientes.'}</p>
                    <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">{dateText(entry.last_message_created_at || entry.updated_at)}</p>
                  </div>
                </div>
              </button>
            ))}

            {threads.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-[var(--line)] bg-white px-4 py-10 text-center text-sm leading-6 text-[var(--muted)]">
                Aun no hay conversaciones de soporte abiertas.
              </div>
            ) : null}
          </div>
        </div>

        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] p-3 sm:rounded-[28px] sm:p-4">
          {loading ? (
            <div className="app-chat-shell flex items-center justify-center text-sm uppercase tracking-[0.22em] text-[var(--muted)]">
              Cargando conversaciones
            </div>
          ) : !thread ? (
            <div className="app-chat-shell flex flex-col items-center justify-center gap-3 text-center">
              <MessageSquareText size={42} className="text-[var(--accent)]" />
              <p className="text-base font-semibold text-[var(--ink)]">Selecciona una conversacion</p>
              <p className="max-w-sm text-sm leading-6 text-[var(--muted)]">Cuando un cliente escriba, podras responder desde aqui y seguir el historial completo.</p>
            </div>
          ) : (
            <div className="app-chat-shell flex flex-col">
              <div className="rounded-[20px] border border-[var(--line)] bg-white px-4 py-4 sm:rounded-[22px]">
                <div className="flex items-center gap-3">
                  {thread.customer_avatar_url ? (
                    <img src={thread.customer_avatar_url} alt={thread.customer_name} className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-sm font-extrabold text-[var(--accent)]">
                      {String(thread.customer_name || 'C').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-[var(--ink)]">{thread.customer_name}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{thread.customer_email}</p>
                  </div>
                </div>
              </div>

              <div className="app-chat-scroll mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
                {messages.map((entry) => {
                  const fromAdmin = entry.sender_role === 'admin'
                  const fromBot = entry.sender_role === 'bot'
                  return (
                    <div key={entry.id} className={`flex ${fromAdmin ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[88%] rounded-[20px] px-4 py-3 text-sm shadow-sm sm:max-w-[80%] sm:rounded-[24px] ${fromAdmin ? 'bg-[var(--ink)] text-white' : fromBot ? 'border border-[var(--accent-soft)] bg-[#fff2f7] text-[var(--ink)]' : 'border border-[var(--line)] bg-white text-[var(--ink)]'}`}>
                        <p className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${fromAdmin ? 'text-white/72' : 'text-[var(--muted)]'}`}>{entry.sender_name}</p>
                        <p className="mt-2 whitespace-pre-wrap leading-6">{entry.message}</p>
                        <p className={`mt-2 text-[11px] ${fromAdmin ? 'text-white/70' : 'text-[var(--muted)]'}`}>{dateText(entry.created_at)}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <form onSubmit={handleSubmit} className="app-chat-composer mt-4 rounded-[20px] border border-[var(--line)] bg-white p-3 sm:rounded-[24px]">
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Responde al cliente desde aqui..."
                  className="h-24 w-full resize-none border-none bg-transparent px-2 py-2 text-sm outline-none sm:h-28"
                />
                <div className="mt-3 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={sending || !selectedThreadId}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-deep)] disabled:opacity-70 sm:w-auto"
                  >
                    <Send size={16} />
                    {sending ? 'Enviando...' : 'Responder'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
