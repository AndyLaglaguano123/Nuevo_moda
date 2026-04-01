import React, { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { HeartHandshake, Package, ShoppingBag, Sparkles } from 'lucide-react'
import { orderService, supportService, userService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import ProfileEditorCard from '../components/ProfileEditorCard'
import CustomerSupportCard from '../components/CustomerSupportCard'

const dateText = (value) => value ? new Date(value).toLocaleString() : 'Sin fecha'
const money = (value) => `$${Number(value || 0).toFixed(2)}`

export default function AccountDashboardPage() {
  const { user, setUser } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [profile, setProfile] = useState(null)
  const [orders, setOrders] = useState([])
  const [supportThread, setSupportThread] = useState(null)
  const [supportMessages, setSupportMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadIssue, setLoadIssue] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [supportSending, setSupportSending] = useState(false)

  const tab = searchParams.get('tab') || 'overview'

  const changeTab = (nextTab) => {
    setSearchParams(nextTab === 'overview' ? {} : { tab: nextTab })
  }

  const loadSupport = async () => {
    const response = await supportService.getMyThread()
    setSupportThread(response.data?.thread || null)
    setSupportMessages(response.data?.messages || [])
  }

  const loadAccount = async () => {
    setLoading(true)
    setLoadIssue('')

    try {
      const [profileRes, ordersRes, supportRes] = await Promise.allSettled([
        userService.getProfile(),
        orderService.getAll(),
        supportService.getMyThread(),
      ])

      const issues = []

      if (profileRes.status === 'fulfilled') {
        setProfile(profileRes.value.data || null)
        if (profileRes.value.data) {
          setUser(profileRes.value.data)
        }
      } else {
        issues.push('perfil')
        console.error('Error cargando perfil:', profileRes.reason)
      }

      if (ordersRes.status === 'fulfilled') {
        setOrders(ordersRes.value.data || [])
      } else {
        issues.push('pedidos')
        console.error('Error cargando pedidos del cliente:', ordersRes.reason)
      }

      if (supportRes.status === 'fulfilled') {
        setSupportThread(supportRes.value.data?.thread || null)
        setSupportMessages(supportRes.value.data?.messages || [])
      } else {
        issues.push('soporte')
        console.error('Error cargando soporte del cliente:', supportRes.reason)
      }

      if (issues.length) {
        setLoadIssue(`Algunos modulos del panel no cargaron por completo: ${issues.join(', ')}.`)
      }
    } catch (error) {
      console.error('Error cargando panel de cliente:', error)
      setLoadIssue('No se pudo cargar tu panel en este momento.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAccount()
  }, [])

  useEffect(() => {
    if (tab !== 'support') return undefined

    const intervalId = window.setInterval(() => {
      loadSupport().catch(() => {})
    }, 15000)

    return () => window.clearInterval(intervalId)
  }, [tab])

  const orderMetrics = useMemo(() => {
    const pending = orders.filter((order) => order.status === 'pending').length
    const completed = orders.filter((order) => ['confirmed', 'shipped', 'delivered'].includes(order.status)).length
    const totalSpent = orders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0)

    return [
      { label: 'Pedidos', value: orders.length, icon: ShoppingBag },
      { label: 'Pendientes', value: pending, icon: Package },
      { label: 'Completados', value: completed, icon: HeartHandshake },
      { label: 'Invertido', value: money(totalSpent), icon: Sparkles },
    ]
  }, [orders])

  const handleSaveProfile = async (payload) => {
    setProfileSaving(true)

    try {
      const response = await userService.updateProfile(payload)
      setProfile(response.data?.user || null)
      if (response.data?.user) {
        setUser(response.data.user)
      }
    } catch (error) {
      alert(error.response?.data?.error || 'No se pudo guardar el perfil')
    } finally {
      setProfileSaving(false)
    }
  }

  const handleSendSupport = async (message) => {
    setSupportSending(true)

    try {
      await supportService.sendMyMessage(message)
      await loadSupport()
    } catch (error) {
      alert(error.response?.data?.error || 'No se pudo enviar el mensaje')
    } finally {
      setSupportSending(false)
    }
  }

  if (loading) {
    return <div className="section-shell px-1 py-24 text-center text-sm uppercase tracking-[0.3em] text-[var(--muted)]">Cargando tu panel</div>
  }

  return (
    <main className="pb-24 pt-2 sm:pb-20 sm:pt-4">
      <section className="section-shell px-1">
        <div className="overflow-hidden rounded-[28px] bg-white/82 p-5 shadow-[0_24px_60px_rgba(34,24,33,0.08)] sm:rounded-[36px] sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">Panel de cliente</p>
              <h1 className="headline mt-3 text-3xl font-bold text-[var(--ink)] sm:text-4xl">Hola, {profile?.name || user?.name || 'Moda Lover'}</h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)] sm:text-base">Desde aqui puedes actualizar tu perfil, revisar pedidos y conversar con el admin sin salir de la pagina.</p>
            </div>
            <div className="self-start rounded-[24px] fashion-dark px-5 py-4 text-white sm:self-auto sm:rounded-[28px]">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Miembro desde</p>
              <p className="mt-2 text-2xl font-extrabold">{profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Hoy'}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {[
              ['overview', 'Resumen'],
              ['orders', 'Pedidos'],
              ['support', 'Soporte'],
              ['profile', 'Perfil'],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => changeTab(id)}
                className={`rounded-full px-5 py-3 text-sm font-semibold transition ${tab === id ? 'bg-[var(--ink)] text-white' : 'border border-[var(--line)] bg-white text-[var(--ink)]'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {loadIssue ? (
            <div className="mt-6 rounded-[24px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {loadIssue}
            </div>
          ) : null}
        </div>
      </section>

      {tab === 'overview' ? (
        <section className="section-shell px-1 py-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {orderMetrics.map((item) => {
              const Icon = item.icon
              return (
                <article key={item.label} className="rounded-[28px] border border-white/60 bg-white/84 p-5 shadow-[0_18px_48px_rgba(34,24,33,0.08)]">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[var(--muted)]">{item.label}</p>
                    <div className="rounded-2xl bg-[var(--accent-soft)] p-3 text-[var(--accent)]"><Icon size={18} /></div>
                  </div>
                  <p className="mt-5 text-3xl font-extrabold text-[var(--ink)]">{item.value}</p>
                </article>
              )
            })}
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <section className="rounded-[30px] border border-white/60 bg-white/84 p-6 shadow-[0_18px_48px_rgba(34,24,33,0.08)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Tus pedidos</p>
                  <h2 className="mt-2 text-2xl font-bold text-[var(--ink)]">Historial reciente</h2>
                </div>
                <button onClick={() => changeTab('orders')} className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]">
                  Ver todos
                </button>
              </div>
              <div className="mt-5 space-y-3">
                {orders.slice(0, 4).map((order) => (
                  <div key={order.id} className="rounded-[22px] border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold text-[var(--ink)]">Pedido #{order.id}</p>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">{order.status}</span>
                    </div>
                    <p className="mt-2 text-sm text-[var(--muted)]">{money(order.total_amount)} | Pago {order.payment_status || 'pending'}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{dateText(order.created_at)}</p>
                  </div>
                ))}
                {orders.length === 0 ? (
                  <div className="rounded-[22px] border border-dashed border-[var(--line)] bg-[var(--surface-strong)] px-4 py-8 text-center text-sm leading-6 text-[var(--muted)]">
                    Aun no tienes pedidos. Explora el catalogo para empezar.
                  </div>
                ) : null}
              </div>
            </section>

            <section className="rounded-[30px] border border-white/60 bg-white/84 p-6 shadow-[0_18px_48px_rgba(34,24,33,0.08)]">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Accesos rapidos</p>
              <div className="mt-5 grid gap-3">
                <Link to="/products" className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] px-5 py-4 font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]">
                  Seguir comprando en el catalogo
                </Link>
                <button onClick={() => changeTab('support')} className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] px-5 py-4 text-left font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]">
                  Abrir chat directo con administracion
                </button>
                <button onClick={() => changeTab('profile')} className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] px-5 py-4 text-left font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]">
                  Actualizar foto y datos del perfil
                </button>
              </div>

              <div className="mt-5 rounded-[26px] bg-[linear-gradient(135deg,#fff0f5,#fff9fb)] p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Perfil activo</p>
                <div className="mt-4 flex items-center gap-4">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.name} className="h-16 w-16 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-lg font-extrabold text-[var(--accent)]">
                      {String(profile?.name || user?.name || 'M').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-[var(--ink)]">{profile?.name || user?.name}</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">{profile?.email || user?.email}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{profile?.phone || 'Sin telefono registrado'}</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </section>
      ) : null}

      {tab === 'orders' ? (
        <section className="section-shell px-1 py-6">
          <div className="rounded-[30px] border border-white/60 bg-white/84 p-6 shadow-[0_18px_48px_rgba(34,24,33,0.08)] overflow-auto">
            <h2 className="text-2xl font-bold text-[var(--ink)]">Todos tus pedidos</h2>
            <table className="mt-6 min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                  <th className="pb-3 pr-4">Pedido</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3 pr-4">Estado</th>
                  <th className="pb-3 pr-4">Pago</th>
                  <th className="pb-3">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-[var(--line)] align-top">
                    <td className="py-4 pr-4 font-semibold text-[var(--ink)]">#{order.id}</td>
                    <td className="py-4 pr-4 text-[var(--ink)]">{money(order.total_amount)}</td>
                    <td className="py-4 pr-4 text-[var(--muted)]">{order.status}</td>
                    <td className="py-4 pr-4 text-[var(--muted)]">{order.payment_status || 'pending'}</td>
                    <td className="py-4 text-[var(--muted)]">{dateText(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 ? (
              <div className="py-8 text-center text-sm leading-6 text-[var(--muted)]">
                Aun no tienes pedidos registrados.
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {tab === 'support' ? (
        <section className="section-shell px-1 py-6">
          <CustomerSupportCard
            thread={supportThread}
            messages={supportMessages}
            loading={false}
            sending={supportSending}
            onSend={handleSendSupport}
          />
        </section>
      ) : null}

      {tab === 'profile' ? (
        <section className="section-shell px-1 py-6">
          <ProfileEditorCard
            title="Tu perfil de cliente"
            subtitle="Actualiza tus datos, agrega una foto y mantén tu informacion lista para pedidos y soporte."
            profile={profile}
            saving={profileSaving}
            onSave={handleSaveProfile}
          />
        </section>
      ) : null}
    </main>
  )
}
