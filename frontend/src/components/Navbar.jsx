import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Menu, X, LogOut, Settings, Home, Search, ShoppingBag, User, Heart, ShieldCheck } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const profileHref = user?.role === 'admin' ? '/admin?tab=profile' : '/account'
  const supportHref = user?.role === 'admin' ? '/admin?tab=support' : '/account?tab=support'

  const handleLogout = () => {
    logout()
    navigate('/')
    setMobileMenuOpen(false)
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const normalizedSearch = searchTerm.trim()
    navigate(normalizedSearch ? `/products?q=${encodeURIComponent(normalizedSearch)}` : '/products')
    setMobileMenuOpen(false)
  }

  const menuItems = [
    { label: 'Inicio', href: '/', icon: Home },
    { label: 'Novedades', href: '/products', icon: ShoppingBag },
    { label: 'Ropa de mujer', href: '/products', icon: ShoppingBag },
    { label: 'Ofertas', href: '/products', icon: ShoppingBag },
    ...(user ? [{ label: 'Soporte', href: supportHref, icon: Settings }] : []),
    ...(user && user.role !== 'admin' ? [{ label: 'Mi panel', href: '/account', icon: User }] : []),
    ...(user?.role === 'admin' ? [{ label: 'Admin', href: '/admin', icon: Settings }] : []),
  ]

  const linkClassName = ({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-[var(--ink)] text-white' : 'text-[var(--ink)]/76 hover:bg-white/75 hover:text-[var(--ink)]'}`

  return (
    <header className="sticky top-0 z-50 px-2 py-2 sm:px-4 sm:py-4">
      <div className="relative">
      <nav className="section-shell glass-panel flex items-center justify-between gap-3 rounded-[24px] px-4 py-3 sm:rounded-[28px] sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-3">
          <div>
            <p className="headline text-[1.7rem] font-bold leading-none tracking-tight sm:text-[2rem]">Moda Engell</p>
            <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--muted)]">Fashion marketplace</p>
          </div>
        </Link>

        <div className="hidden min-w-0 flex-1 items-center justify-center gap-2 2xl:flex">
          {menuItems.map((item) => (
            <NavLink key={`${item.href}-${item.label}`} to={item.href} className={linkClassName}>
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden min-w-0 items-center gap-2 xl:flex 2xl:gap-3">
          <form onSubmit={handleSearchSubmit} className="hidden items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-2 xl:flex">
            <Search size={16} className="text-[var(--muted)]" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Vestidos, blusas, faldas..."
              className="w-40 min-w-0 border-none bg-transparent text-sm text-[var(--ink)] outline-none 2xl:w-52"
            />
          </form>
          {user ? (
            <>
              <Link to={profileHref} className="flex min-w-0 items-center gap-3 rounded-full border border-[var(--line)] bg-white/60 px-3 py-2 text-right transition hover:bg-white 2xl:px-4">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent)]">
                    {String(user.name || 'M').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 max-w-[150px] 2xl:max-w-[190px]">
                  <p className="truncate text-sm font-bold text-[var(--ink)]">{user.name}</p>
                  <p className="truncate text-xs uppercase tracking-[0.24em] text-[var(--muted)]">{user.role === 'admin' ? 'Administrador' : 'Cliente'}</p>
                </div>
              </Link>
              <button className="hidden h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--ink)] 2xl:inline-flex">
                <Heart size={16} />
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 2xl:px-4"
              >
                <LogOut size={16} />
                <span className="hidden 2xl:inline">Salir</span>
              </button>
            </>
          ) : (
            <>
              <button className="hidden h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--ink)] 2xl:inline-flex">
                <Heart size={16} />
              </button>
              <Link to="/login" className="rounded-full px-3 py-2 text-sm font-semibold text-[var(--ink)] transition hover:bg-white/60 2xl:px-4">
                Iniciar sesion
              </Link>
              <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#db2d6a] 2xl:px-5">
                <User size={16} />
                <span className="hidden 2xl:inline">Crear cuenta</span>
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-white/70 text-[var(--ink)] 2xl:hidden"
          aria-label="Abrir menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {mobileMenuOpen && (
        <div className="absolute left-0 right-0 top-full z-50 pt-3 2xl:hidden">
        <div className="section-shell glass-panel rounded-[24px] px-4 py-4 sm:rounded-[28px]">
          <form onSubmit={handleSearchSubmit} className="mb-4 flex items-center gap-2 rounded-2xl border border-[var(--line)] bg-white px-4 py-3">
            <Search size={16} className="text-[var(--muted)]" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar en el catalogo"
              className="w-full border-none bg-transparent text-sm text-[var(--ink)] outline-none"
            />
          </form>
          <div className="flex flex-col gap-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={`${item.href}-${item.label}`}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${isActive ? 'bg-[var(--ink)] text-white' : 'bg-white/70 text-[var(--ink)]'}`}
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              )
            })}
          </div>

          <div className="mt-4 border-t border-[var(--line)] pt-4">
            {user ? (
              <div className="space-y-3">
                <Link to={profileHref} onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.name} className="h-11 w-11 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent)]">
                      {String(user.name || 'M').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-bold">{user.name}</p>
                    <p className="mt-1 flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                      <ShieldCheck size={14} />
                      {user.role === 'admin' ? 'Administrador' : 'Cliente'}
                    </p>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-700"
                >
                  <LogOut size={16} />
                  Cerrar sesion
                </button>
              </div>
            ) : (
              <div className="grid gap-3">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="rounded-2xl bg-white/70 px-4 py-3 text-center font-semibold">
                  Iniciar sesion
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="rounded-2xl bg-[var(--ink)] px-4 py-3 text-center font-semibold text-white">
                  Crear cuenta
                </Link>
              </div>
            )}
          </div>
        </div>
        </div>
      )}
      </div>
    </header>
  )
}
