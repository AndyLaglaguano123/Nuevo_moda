import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { analyticsService, adminService } from '../services/api'
import { getVisitorSessionId } from '../utils/session'
import { ArrowRight, BadgePercent, Heart, Package, ShieldCheck, Shirt, ShoppingCart, Star, TrendingUp, Truck, Users } from 'lucide-react'
import HomeHeroCarousel from '../components/HomeHeroCarousel'

const featureCards = [
  { icon: BadgePercent, title: 'Promociones claras', text: 'Descuentos y precios visibles sin llenar la portada de bloques innecesarios.' },
  { icon: Shirt, title: 'Ropa femenina', text: 'La entrada comunica vestidos, blusas y conjuntos desde la primera imagen.' },
  { icon: Star, title: 'Modelos destacados', text: 'El carrusel ayuda a empujar prendas nuevas, top ventas y salidas de temporada.' },
  { icon: Heart, title: 'Favoritos visuales', text: 'Una vitrina mas limpia para productos que deben llamar la atencion rapido.' },
]

const perks = [
  { icon: Truck, title: 'Entrega coordinada', text: 'La compra se puede cerrar rapido por chat y confirmar por transferencia.' },
  { icon: ShieldCheck, title: 'Compra confiable', text: 'Fotos grandes, informacion clara y contacto directo con la tienda.' },
  { icon: Heart, title: 'Atencion cercana', text: 'Los clientes pueden escribir dentro de la misma pagina y esperar respuesta del admin.' },
  { icon: Users, title: 'Panel editable', text: 'La portada ya queda lista para cambiarse desde la web sin programar.' },
]

export default function HomePage() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    total_products: 0,
    total_orders: 0,
    total_users: 0,
    total_visits: 0,
    revenue: 0,
  })

  useEffect(() => {
    analyticsService.registerVisit({
      session_id: getVisitorSessionId(),
      page: 'home',
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (user?.role !== 'admin') return

    const fetchStats = async () => {
      try {
        const response = await adminService.getSummary()
        setStats(response.data?.metrics || {})
      } catch (error) {
        console.error('Error cargando estadisticas:', error)
      }
    }

    fetchStats()
  }, [user])

  const adminCards = useMemo(() => ([
    { label: 'Visitas', value: stats.total_visits || 0, icon: Users },
    { label: 'Productos', value: stats.total_products || 0, icon: Package },
    { label: 'Pedidos', value: stats.total_orders || 0, icon: ShoppingCart },
    { label: 'Ventas', value: `$${Number(stats.revenue || 0).toFixed(2)}`, icon: TrendingUp },
  ]), [stats])

  return (
    <main className="pb-20">
      <HomeHeroCarousel user={user} />

      <section className="section-shell px-1 py-4">
        <div className="grid gap-4 rounded-[34px] bg-white/82 p-5 shadow-[0_24px_60px_rgba(34,24,33,0.08)] sm:grid-cols-2 lg:grid-cols-4 lg:p-6">
          {featureCards.map((item) => {
            const Icon = item.icon
            return (
              <article key={item.title} className="rounded-[26px] border border-[var(--line)] bg-[var(--surface-strong)] p-5">
                <div className="inline-flex rounded-full bg-[var(--accent-soft)] p-3 text-[var(--accent)]"><Icon size={18} /></div>
                <h3 className="mt-4 text-lg font-bold text-[var(--ink)]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.text}</p>
              </article>
            )
          })}
        </div>
      </section>

      {user?.role === 'admin' && (
        <section className="section-shell px-1 py-4">
          <div className="rounded-[34px] bg-[linear-gradient(135deg,rgba(255,255,255,0.82),rgba(255,255,255,0.58))] p-6 shadow-[0_18px_50px_rgba(34,24,33,0.08)] sm:p-8">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">Resumen operativo</p>
                <h2 className="headline mt-2 text-3xl font-bold">Panel rapido de Moda Engell</h2>
              </div>
              <Link to="/admin?tab=content" className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-3 font-semibold text-white transition hover:bg-[var(--brand-deep)]">
                Editar contenido
                <ArrowRight size={18} />
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {adminCards.map((card) => {
                const Icon = card.icon
                return (
                  <div key={card.label} className="rounded-[28px] border border-white/55 bg-white/78 p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[var(--muted)]">{card.label}</p>
                      <div className="rounded-2xl bg-[var(--accent-soft)] p-3 text-[var(--accent)]"><Icon size={20} /></div>
                    </div>
                    <p className="mt-5 text-3xl font-extrabold text-[var(--ink)]">{card.value}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      <section className="section-shell px-1 py-10">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {perks.map((perk) => {
            const Icon = perk.icon
            return (
              <article key={perk.title} className="metric-card rounded-[28px] p-6 transition hover:-translate-y-1">
                <div className="inline-flex rounded-2xl bg-[var(--accent-soft)] p-3 text-[var(--accent)]"><Icon size={22} /></div>
                <h3 className="mt-5 text-xl font-bold">{perk.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{perk.text}</p>
              </article>
            )
          })}
        </div>
      </section>
    </main>
  )
}
