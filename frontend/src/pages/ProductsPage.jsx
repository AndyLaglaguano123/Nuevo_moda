import React, { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertCircle, Building2, Check, Heart, MessageCircle, Minus, Plus, Search, Shirt, ShoppingBag, ShoppingCart, Star, Trash2 } from 'lucide-react'
import { analyticsService, orderService, productService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { getVisitorSessionId } from '../utils/session'

const formatPrice = (value) => `$${Number(value || 0).toFixed(2)}`

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '593999999999'
const TRANSFER_BANK = import.meta.env.VITE_TRANSFER_BANK || 'Banco Pichincha'
const TRANSFER_OWNER = import.meta.env.VITE_TRANSFER_OWNER || 'Moda Engell'
const TRANSFER_ACCOUNT = import.meta.env.VITE_TRANSFER_ACCOUNT || 'Cuenta por configurar'
const quickFilters = ['Vestidos', 'Blusas', 'Novedades', 'Rebajas']

function normalizeProducts(data) {
  return (data || []).map((product) => ({
    ...product,
    price: Number(product.price || 0),
    stock: Number(product.stock || 0),
    views_count: Number(product.views_count || 0),
  }))
}

function productBackdrop(index) {
  const backdrops = [
    'bg-[linear-gradient(180deg,#f4d7df_0%,#fff8fa_55%,#f7edf0_100%)]',
    'bg-[linear-gradient(180deg,#efe3df_0%,#fffaf8_55%,#f4eeeb_100%)]',
    'bg-[linear-gradient(180deg,#f1dfe6_0%,#fff9fb_55%,#efe7ea_100%)]',
  ]

  return backdrops[index % backdrops.length]
}

function ProductVisual({ product, index }) {
  const [imageFailed, setImageFailed] = useState(false)
  const showImage = Boolean(product.image_url) && !imageFailed

  if (!showImage) {
    return (
      <div className={`relative h-full overflow-hidden rounded-[28px] ${productBackdrop(index)}`}>
        <div className="flex h-full flex-col justify-between p-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[var(--ink)] shadow-sm">
            <Shirt size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              {product.category || 'Moda Engell'}
            </p>
            <p className="mt-3 max-w-[12ch] text-2xl font-bold leading-tight text-[var(--ink)]">
              {product.name}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative h-full overflow-hidden rounded-[28px] ${productBackdrop(index)}`}>
      <img
        src={product.image_url}
        alt=""
        aria-hidden="true"
        onError={() => setImageFailed(true)}
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.12),rgba(255,255,255,0.34),rgba(255,255,255,0.12))]" />
      <img
        src={product.image_url}
        alt={product.name}
        onError={() => setImageFailed(true)}
        className="relative z-10 h-full w-full object-contain p-6 transition duration-500 group-hover:scale-[1.03]"
      />
    </div>
  )
}

export default function ProductsPage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [showCart, setShowCart] = useState(false)
  const [checkoutState, setCheckoutState] = useState({ loading: false, message: '', type: '' })
  const [customerData, setCustomerData] = useState({ city: '', address: '', notes: '' })

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await productService.getAll()
        setProducts(normalizeProducts(response.data))
      } catch (err) {
        setError('No pudimos cargar el catalogo en este momento.')
      } finally {
        setLoading(false)
      }
    }

    analyticsService.registerVisit({
      session_id: getVisitorSessionId(),
      page: 'products',
    }).catch(() => {})

    loadProducts()
  }, [])

  useEffect(() => {
    setQuery(searchParams.get('q') || '')
  }, [searchParams])

  const syncQuery = (nextQuery) => {
    const normalizedQuery = String(nextQuery || '').trim()
    setQuery(nextQuery)

    if (!normalizedQuery) {
      setSearchParams({})
      return
    }

    setSearchParams({ q: normalizedQuery })
  }

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    if (!normalizedQuery) return products

    return products.filter((product) => {
      return [
        product.name,
        product.description,
        product.category,
        product.material,
        product.colors,
        product.sizes,
        product.sku,
      ].some((field) => String(field || '').toLowerCase().includes(normalizedQuery))
    })
  }, [products, query])

  const addToCart = (product) => {
    setCheckoutState({ loading: false, message: '', type: '' })
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === product.id)
      if (existing) {
        return currentCart.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      }
      return [...currentCart, { ...product, quantity: 1 }]
    })
    setShowCart(true)
  }

  const registerInterest = async (product) => {
    try {
      await analyticsService.registerProductView(product.id)
      setProducts((current) => current.map((item) => item.id === product.id ? { ...item, views_count: Number(item.views_count || 0) + 1 } : item))
    } catch (err) {
      console.error('No se pudo registrar la vista del modelo', err)
    }
  }

  const removeFromCart = (productId) => {
    setCart((currentCart) => currentCart.filter((item) => item.id !== productId))
  }

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }

    setCart((currentCart) => currentCart.map((item) => item.id === productId ? { ...item, quantity } : item))
  }

  const total = cart.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0)
  const units = cart.reduce((acc, item) => acc + item.quantity, 0)

  const buildWhatsappMessage = (orderId) => {
    const lines = [
      'Hola Moda Engell, quiero confirmar mi compra por transferencia.',
      '',
      `Cliente: ${user?.name || 'Sin nombre'}`,
      `Correo: ${user?.email || 'Sin correo'}`,
      customerData.city ? `Ciudad: ${customerData.city}` : null,
      customerData.address ? `Direccion: ${customerData.address}` : null,
      orderId ? `Pedido registrado: #${orderId}` : null,
      '',
      'Modelos seleccionados:',
      ...cart.map((item) => `- ${item.name} x${item.quantity} - ${formatPrice(item.price * item.quantity)}`),
      '',
      `Total estimado: ${formatPrice(total)}`,
      'Metodo de pago: Transferencia bancaria',
      `Banco: ${TRANSFER_BANK}`,
      `Titular: ${TRANSFER_OWNER}`,
      `Cuenta: ${TRANSFER_ACCOUNT}`,
      customerData.notes ? `Notas: ${customerData.notes}` : null,
    ].filter(Boolean)

    return encodeURIComponent(lines.join('\n'))
  }

  const handleCheckout = async () => {
    if (!user) {
      setCheckoutState({ loading: false, type: 'error', message: 'Inicia sesion para continuar la compra por WhatsApp.' })
      return
    }

    if (cart.length === 0) {
      setCheckoutState({ loading: false, type: 'error', message: 'Agrega al menos un modelo al carrito.' })
      return
    }

    try {
      setCheckoutState({ loading: true, type: '', message: '' })
      const items = cart.map((item) => ({ product_id: item.id, quantity: item.quantity }))
      const response = await orderService.create({
        items,
        shipping_address: customerData.address || 'Confirmar direccion por WhatsApp',
        city: customerData.city || 'Por confirmar',
        customer_notes: customerData.notes || 'Cliente desea finalizar por WhatsApp con transferencia bancaria.',
        payment_method: 'transfer',
      })

      const orderId = response.data?.order?.id
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${buildWhatsappMessage(orderId)}`
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer')

      setCart([])
      setShowCart(false)
      setCustomerData({ city: '', address: '', notes: '' })
      setCheckoutState({ loading: false, type: 'success', message: `Pedido #${orderId || ''} creado. Continuamos por WhatsApp para confirmar la transferencia.` })
    } catch (err) {
      setCheckoutState({ loading: false, type: 'error', message: err.response?.data?.message || 'No se pudo completar la compra.' })
    }
  }

  if (loading) {
    return <div className="section-shell px-1 py-24 text-center text-sm uppercase tracking-[0.3em] text-[var(--muted)]">Cargando catalogo</div>
  }

  return (
    <main className="pb-20 pt-4">
      <section className="section-shell grid gap-6 px-1 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="editorial-panel overflow-hidden rounded-[40px] p-7 sm:p-8">
            <div className="grid gap-6 xl:grid-cols-[1fr_280px] xl:items-end">
              <div>
                <p className="editorial-badge w-fit">Catalogo de temporada</p>
                <h1 className="headline mt-4 max-w-[12ch] text-4xl font-bold leading-[0.96] text-[var(--ink)] sm:text-5xl">
                  Prendas para diario, salida y ocasiones especiales
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
                  Un catálogo más limpio, con mejores fotos, búsqueda directa y compra guiada por WhatsApp para cerrar ventas reales con atención personalizada.
                </p>
                <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  {quickFilters.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => syncQuery(chip)}
                      className={`rounded-full border px-4 py-3 transition ${query.trim().toLowerCase() === chip.toLowerCase() ? 'border-[var(--ink)] bg-[var(--ink)] text-white' : 'border-[var(--line)] bg-white/86 hover:border-[var(--accent)] hover:text-[var(--accent)]'}`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              <div className="editorial-soft rounded-[30px] border border-white/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">Vista rápida</p>
                <div className="mt-4 grid gap-3">
                  <div className="rounded-[22px] bg-white/90 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Modelos visibles</p>
                    <p className="mt-2 text-3xl font-extrabold text-[var(--ink)]">{filteredProducts.length}</p>
                  </div>
                  <div className="rounded-[22px] bg-white/90 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Carrito actual</p>
                    <p className="mt-2 text-3xl font-extrabold text-[var(--ink)]">{units}</p>
                  </div>
                  <button
                    onClick={() => setShowCart((open) => !open)}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 py-3 font-semibold text-white transition hover:bg-[var(--brand-deep)]"
                  >
                    <ShoppingCart size={18} />
                    Ver carrito
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-7 grid gap-4 xl:grid-cols-[1fr_auto] xl:items-center">
              <label className="relative block">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                <input
                  value={query}
                  onChange={(e) => syncQuery(e.target.value)}
                  placeholder="Buscar vestidos, blusas, tops o accesorios..."
                  className="editorial-input"
                />
              </label>
              <div className="rounded-full border border-[var(--line)] bg-white/90 px-5 py-3 text-sm font-semibold text-[var(--muted)]">
                Pago por transferencia y cierre por WhatsApp
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-3 rounded-[28px] border border-red-200 bg-red-50 px-5 py-4 text-red-700">
              <AlertCircle size={18} className="mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          {checkoutState.message && (
            <div className={`flex items-start gap-3 rounded-[28px] px-5 py-4 ${checkoutState.type === 'success' ? 'border border-emerald-200 bg-emerald-50 text-emerald-700' : 'border border-amber-200 bg-amber-50 text-amber-700'}`}>
              {checkoutState.type === 'success' ? <Check size={18} className="mt-0.5" /> : <AlertCircle size={18} className="mt-0.5" />}
              <p>{checkoutState.message}</p>
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {filteredProducts.map((product, index) => (
              <article key={product.id} className="group editorial-card overflow-hidden rounded-[32px] transition hover:-translate-y-1 hover:shadow-[0_26px_64px_rgba(34,24,33,0.12)]">
                <div className="relative h-[340px] overflow-hidden p-4">
                  <div className="absolute left-7 top-7 z-20">
                    <span className="rounded-full bg-white/92 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--ink)] shadow-sm">
                      {index % 2 === 0 ? 'Nuevo' : 'Destacado'}
                    </span>
                  </div>
                  <div className="absolute right-7 top-7 z-20">
                    <button className="rounded-full bg-white/92 p-2 text-[var(--ink)] shadow-sm">
                      <Heart size={16} />
                    </button>
                  </div>
                  <ProductVisual product={product} index={index} />
                  <div className="pointer-events-none absolute inset-x-7 bottom-7 z-20 flex items-end justify-between gap-3">
                    <div className="rounded-full bg-white/92 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                      {product.category || 'Moda Engell'}
                    </div>
                    <div className={`rounded-full px-3 py-1 text-xs font-semibold ${product.stock > 0 ? 'bg-white/92 text-[var(--ink)]' : 'bg-red-100 text-red-700'}`}>
                      {product.stock > 0 ? `${product.stock} stock` : 'Agotado'}
                    </div>
                  </div>
                </div>
                <div className="p-5 pt-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1 text-[#ff7a00]">
                      {Array.from({ length: 5 }).map((_, starIndex) => <Star key={starIndex} size={15} fill="currentColor" />)}
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                      {product.views_count} visitas
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
                    {product.material || 'Coleccion actual'}
                  </p>
                  <h2 className="mt-3 text-[1.35rem] font-bold leading-tight text-[var(--ink)]">{product.name}</h2>
                  <p className="mt-3 min-h-[72px] text-sm leading-6 text-[var(--muted)]">{product.description || 'Producto listo para destacarse en una tienda de moda femenina.'}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.sizes ? (
                      <span className="rounded-full border border-[var(--line)] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                        Tallas: {product.sizes}
                      </span>
                    ) : null}
                    {product.colors ? (
                      <span className="rounded-full border border-[var(--line)] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                        Colores: {product.colors}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-5 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Precio</p>
                      <p className="mt-1 text-3xl font-extrabold text-[var(--accent)]">{formatPrice(product.price)}</p>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Link
                        to={`/products/${product.id}`}
                        onClick={() => registerInterest(product)}
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        Ver detalle
                      </Link>
                      <button
                        onClick={() => addToCart(product)}
                        disabled={product.stock === 0}
                        className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-deep)] disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        <ShoppingBag size={16} />
                        Agregar
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="editorial-panel rounded-[28px] px-6 py-10 text-center">
              <p className="text-lg font-bold text-[var(--ink)]">No encontramos productos con esa busqueda.</p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Prueba con nombre, categoria, material, talla o SKU.</p>
              <button
                onClick={() => syncQuery('')}
                className="mt-5 rounded-full border border-[var(--line)] bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)]"
              >
                Limpiar busqueda
              </button>
            </div>
          ) : null}
        </div>

        <aside className={`${showCart ? 'block' : 'hidden'} xl:block`}>
          <div className="editorial-panel sticky top-28 rounded-[32px] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">Resumen</p>
                <h2 className="headline mt-2 text-2xl font-bold">Tu carrito</h2>
              </div>
              <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-2 text-sm font-bold text-[var(--accent)]">{units} items</div>
            </div>

            {!user && (
              <div className="mt-5 rounded-[24px] border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                Puedes explorar libremente. Para cerrar el pedido necesitas <Link to="/login" className="font-bold underline">iniciar sesion</Link>.
              </div>
            )}

            {cart.length === 0 ? (
              <div className="mt-8 rounded-[28px] border border-dashed border-[var(--line)] px-5 py-10 text-center">
                <p className="font-semibold text-[var(--ink)]">Tu carrito esta vacio</p>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Agrega productos para ver aqui el resumen de compra.</p>
              </div>
            ) : (
              <>
                <div className="mt-6 space-y-4">
                  {cart.map((item) => (
                    <div key={item.id} className="rounded-[24px] border border-[var(--line)] bg-white/92 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-bold text-[var(--ink)]">{item.name}</h3>
                          <p className="mt-1 text-sm text-[var(--muted)]">{formatPrice(item.price)} c/u</p>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="text-red-600 transition hover:text-red-700"><Trash2 size={16} /></button>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center gap-3 rounded-full border border-[var(--line)] bg-white px-3 py-2">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="text-[var(--muted)]"><Minus size={16} /></button>
                          <span className="w-6 text-center font-bold">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="text-[var(--muted)]"><Plus size={16} /></button>
                        </div>
                        <p className="font-bold text-[var(--ink)]">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-[28px] border border-[var(--line)] bg-white/92 p-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Datos para la entrega</p>
                  <div className="mt-4 grid gap-3">
                    <input
                      value={customerData.city}
                      onChange={(e) => setCustomerData((current) => ({ ...current, city: e.target.value }))}
                      placeholder="Ciudad"
                      className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                    />
                    <input
                      value={customerData.address}
                      onChange={(e) => setCustomerData((current) => ({ ...current, address: e.target.value }))}
                      placeholder="Direccion o sector"
                      className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                    />
                    <textarea
                      value={customerData.notes}
                      onChange={(e) => setCustomerData((current) => ({ ...current, notes: e.target.value }))}
                      placeholder="Talla, color o detalle para confirmar por WhatsApp"
                      className="editorial-textarea h-24"
                    />
                  </div>
                </div>

                <div className="mt-6 rounded-[28px] border border-[var(--accent-soft)] bg-[var(--accent-soft)]/50 p-5 text-[var(--ink)]">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-white p-3 text-[var(--accent)]"><Building2 size={18} /></div>
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Pago por transferencia</p>
                      <p className="text-base font-bold">{TRANSFER_BANK}</p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2 text-sm leading-6">
                    <p><strong>Titular:</strong> {TRANSFER_OWNER}</p>
                    <p><strong>Cuenta:</strong> {TRANSFER_ACCOUNT}</p>
                    <p>Cuando confirmes, te llevamos a WhatsApp para coordinar el comprobante y finalizar la venta.</p>
                  </div>
                </div>

                <div className="editorial-dark mt-6 rounded-[28px] p-5 text-white">
                  <div className="flex items-center justify-between text-sm text-slate-300"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-300"><span>Metodo</span><span>Transferencia</span></div>
                  <div className="mt-5 flex items-center justify-between text-2xl font-extrabold"><span>Total</span><span>{formatPrice(total)}</span></div>
                </div>

                <button onClick={handleCheckout} disabled={checkoutState.loading} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-4 font-bold text-white transition hover:bg-[#db2d6a] disabled:cursor-not-allowed disabled:opacity-70">
                  <MessageCircle size={18} />
                  {checkoutState.loading ? 'Procesando pedido...' : user ? 'Finalizar por WhatsApp' : 'Inicia sesion para comprar'}
                </button>
              </>
            )}
          </div>
        </aside>
      </section>
    </main>
  )
}
