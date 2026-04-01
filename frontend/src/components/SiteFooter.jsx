import React from 'react'
import { Link } from 'react-router-dom'
import { HeartHandshake, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function SiteFooter() {
  const { user } = useAuth()
  const supportHref = user?.role === 'admin' ? '/admin?tab=support' : user ? '/account?tab=support' : '/login'
  const panelHref = user?.role === 'admin' ? '/admin' : user ? '/account' : '/register'

  return (
    <footer className="section-shell px-1 pb-6 pt-10 sm:pb-8">
      <div className="overflow-hidden rounded-[34px] bg-[linear-gradient(135deg,#151515_0%,#242228_45%,#3a3338_100%)] px-5 py-8 text-white shadow-[0_24px_70px_rgba(15,15,15,0.24)] sm:px-7 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1fr]">
          <div>
            <p className="headline text-4xl font-bold tracking-tight sm:text-5xl">Moda Engell</p>
            <p className="mt-3 max-w-md text-sm leading-7 text-white/72 sm:text-base">
              Tienda online de ropa femenina con catalogo visual, soporte directo desde la pagina y panel administrable para actualizar contenido sin programar.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['Vestidos', 'Blusas', 'Conjuntos', 'Novedades'].map((item) => (
                <span key={item} className="rounded-full border border-white/14 bg-white/8 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/72">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-white/60">Tienda</p>
            <div className="mt-4 grid gap-3 text-sm text-white/82">
              <Link to="/" className="transition hover:text-white">Inicio</Link>
              <Link to="/products" className="transition hover:text-white">Catalogo</Link>
              <Link to="/products?q=novedades" className="transition hover:text-white">Novedades</Link>
              <Link to="/products?q=oferta" className="transition hover:text-white">Ofertas</Link>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-white/60">Cuenta</p>
            <div className="mt-4 grid gap-3 text-sm text-white/82">
              <Link to={panelHref} className="transition hover:text-white">
                {user ? (user.role === 'admin' ? 'Panel admin' : 'Mi cuenta') : 'Crear cuenta'}
              </Link>
              <Link to={supportHref} className="transition hover:text-white">
                {user ? 'Soporte en la app' : 'Ingresar para soporte'}
              </Link>
              {!user ? <Link to="/login" className="transition hover:text-white">Iniciar sesion</Link> : null}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-white/60">Contacto</p>
            <div className="mt-4 space-y-4 text-sm text-white/82">
              <div className="flex items-start gap-3">
                <HeartHandshake size={18} className="mt-0.5 text-white/70" />
                <div>
                  <p className="font-semibold text-white">Atencion directa</p>
                  <p className="mt-1 text-white/68">Responde el administrador desde el chat interno de la tienda.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={18} className="mt-0.5 text-white/70" />
                <div>
                  <p className="font-semibold text-white">Correo base</p>
                  <p className="mt-1 text-white/68">admin@modaengell.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 text-white/70" />
                <div>
                  <p className="font-semibold text-white">Cobertura</p>
                  <p className="mt-1 text-white/68">Entrega local coordinada y pagos por transferencia.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/12 pt-5 text-sm text-white/68 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Moda Engell. Todos los derechos reservados.</p>
          <div className="flex flex-wrap gap-4">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={15} />
              Compra segura
            </span>
            <span>Soporte desde la app</span>
            <span>Diseño responsive</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
