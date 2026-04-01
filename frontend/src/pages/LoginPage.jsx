import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ArrowRight, Heart, Lock, Mail, ShieldCheck, Shirt } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await login(email, password)
      navigate(data?.user?.role === 'admin' ? '/admin' : '/account')
    } catch (err) {
      setError(err.message || 'No pudimos iniciar sesion con esas credenciales.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="section-shell grid min-h-[calc(100vh-120px)] items-center gap-8 px-1 py-6 lg:grid-cols-[1fr_0.95fr]">
      <section className="relative overflow-hidden rounded-[38px] shadow-[0_28px_70px_rgba(34,24,33,0.18)]">
        <img
          src="https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1400&q=80"
          alt="Moda femenina"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(19,17,16,0.24),rgba(19,17,16,0.18),rgba(19,17,16,0.62))]" />
        <div className="relative px-8 py-10 text-white sm:px-10 sm:py-12">
          <div className="max-w-xl">
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur">
            <Shirt size={18} />
              Acceso de cliente
            </div>
            <h1 className="headline text-5xl font-bold leading-[0.95] sm:text-6xl">Entra a tu cuenta</h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-white/88">
              Guarda tus prendas favoritas, revisa pedidos y escríbenos desde la tienda sin salir de la página.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                'Favoritos y prendas guardadas',
                'Seguimiento de pedidos',
                'Soporte dentro de la app',
                'Compra mas rapida desde el celular',
              ].map((item) => (
                <div key={item} className="rounded-[24px] border border-white/20 bg-white/10 px-4 py-4 text-sm font-semibold backdrop-blur-sm">
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-16 flex items-center gap-3 text-sm text-white/82">
            <ShieldCheck size={18} />
            Tus datos, pedidos y conversaciones quedan dentro de tu panel.
          </div>
        </div>
      </section>

      <section className="editorial-panel rounded-[36px] px-6 py-8 sm:px-8 sm:py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">Acceso cliente</p>
          <h2 className="headline mt-3 text-3xl font-bold">Iniciar sesion</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Entra para seguir comprando y gestionar tu cuenta con una experiencia mas elegante y simple.</p>
        </div>

        {error && <div className="mb-6 rounded-[24px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[var(--ink)]">Correo</span>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="cliente@modaengell.com" className="editorial-input" required />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[var(--ink)]">Contrasena</span>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Ingresa tu contrasena" className="editorial-input" required />
            </div>
          </label>

          <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 py-4 font-bold text-white transition hover:bg-[var(--brand-deep)] disabled:opacity-70">
            {!loading ? <ArrowRight size={18} /> : null}
            {loading ? 'Ingresando...' : 'Entrar a Moda Engell'}
          </button>
        </form>

        <div className="mt-6 rounded-[26px] editorial-soft p-4 text-sm leading-6 text-[var(--ink)]">
          <p className="flex items-center gap-2 font-bold"><Heart size={16} /> Guarda looks, favoritos y pedidos</p>
          <p className="mt-2 text-[var(--muted)]">El catálogo es público, pero tu compra final, tus mensajes y tu historial requieren sesión.</p>
        </div>

        <p className="mt-6 text-sm text-[var(--muted)]">
          Aun no tienes cuenta? <Link to="/register" className="font-bold text-[var(--ink)] underline-offset-4 hover:underline">Registrate aqui</Link>
        </p>
      </section>
    </main>
  )
}
