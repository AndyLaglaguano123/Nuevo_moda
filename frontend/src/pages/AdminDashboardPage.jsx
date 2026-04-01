import React, { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Edit2, Eye, Package, ShieldCheck, ShoppingBag, Trash2, UserCircle2, UserPlus2, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { adminService, productService, siteContentService, supportService, userService } from '../services/api'
import ProfileEditorCard from '../components/ProfileEditorCard'
import AdminSupportInbox from '../components/AdminSupportInbox'
import HomeContentEditor from '../components/HomeContentEditor'
import { defaultHomeContent, normalizeHomeContent } from '../utils/homeContent'
import { resizeImage } from '../utils/resizeImage'

const emptyProductForm = { name: '', description: '', price: '', stock: '', image_url: '', category: '', material: '', colors: '', sizes: '', sku: '' }
const emptyUserForm = { name: '', email: '', password: '', role: 'customer' }
const emptySummary = { metrics: {}, recent_users: [], top_products: [], recent_visits: [], recent_orders: [] }

const money = (value) => `$${Number(value || 0).toFixed(2)}`
const dateText = (value) => value ? new Date(value).toLocaleString() : 'Sin fecha'

export default function AdminDashboardPage() {
  const { setUser } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') || 'overview'
  const [summary, setSummary] = useState(emptySummary)
  const [users, setUsers] = useState([])
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [profile, setProfile] = useState(null)
  const [profileSaving, setProfileSaving] = useState(false)
  const [supportThreads, setSupportThreads] = useState([])
  const [selectedSupportThreadId, setSelectedSupportThreadId] = useState(null)
  const [selectedSupportThread, setSelectedSupportThread] = useState(null)
  const [supportMessages, setSupportMessages] = useState([])
  const [supportLoading, setSupportLoading] = useState(false)
  const [supportSending, setSupportSending] = useState(false)
  const [loadIssue, setLoadIssue] = useState('')
  const [homeContentDraft, setHomeContentDraft] = useState(() => normalizeHomeContent(defaultHomeContent))
  const [contentSaving, setContentSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savingProduct, setSavingProduct] = useState(false)
  const [savingUser, setSavingUser] = useState(false)
  const [showProductModal, setShowProductModal] = useState(false)
  const [showUserModal, setShowUserModal] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [editingUserId, setEditingUserId] = useState(null)
  const [productForm, setProductForm] = useState(emptyProductForm)
  const [userForm, setUserForm] = useState(emptyUserForm)
  const [imageError, setImageError] = useState('')
  const [userQuery, setUserQuery] = useState('')
  const [productQuery, setProductQuery] = useState('')
  const [orderQuery, setOrderQuery] = useState('')

  const changeTab = (nextTab) => {
    setSearchParams(nextTab === 'overview' ? {} : { tab: nextTab })
  }

  const loadAll = async () => {
    setLoading(true)
    setLoadIssue('')

    try {
      const [summaryRes, usersRes, productsRes, ordersRes] = await Promise.allSettled([
        adminService.getSummary(),
        adminService.getUsers(),
        adminService.getProducts(),
        adminService.getOrders(),
      ])

      const issues = []

      if (summaryRes.status === 'fulfilled') {
        setSummary(summaryRes.value.data || emptySummary)
      } else {
        setSummary(emptySummary)
        issues.push('resumen')
        console.error('Error cargando resumen admin:', summaryRes.reason)
      }

      if (usersRes.status === 'fulfilled') {
        setUsers(usersRes.value.data || [])
      } else {
        setUsers([])
        issues.push('usuarios')
        console.error('Error cargando usuarios admin:', usersRes.reason)
      }

      if (productsRes.status === 'fulfilled') {
        setProducts(productsRes.value.data || [])
      } else {
        setProducts([])
        issues.push('productos')
        console.error('Error cargando productos admin:', productsRes.reason)
      }

      if (ordersRes.status === 'fulfilled') {
        setOrders(ordersRes.value.data || [])
      } else {
        setOrders([])
        issues.push('pedidos')
        console.error('Error cargando pedidos admin:', ordersRes.reason)
      }

      if (issues.length) {
        setLoadIssue(`No se pudo cargar completamente el panel. Se muestran solo los datos disponibles. Modulos con error: ${issues.join(', ')}.`)
      }
    } catch (error) {
      console.error('Error cargando panel admin:', error)
      setSummary(emptySummary)
      setUsers([])
      setProducts([])
      setOrders([])
      setLoadIssue('No se pudo conectar con el panel administrativo.')
    } finally {
      setLoading(false)
    }
  }

  const loadProfile = async () => {
    try {
      const response = await userService.getProfile()
      setProfile(response.data || null)
      if (response.data) {
        setUser(response.data)
      }
    } catch (error) {
      console.error('Error cargando perfil admin:', error)
    }
  }

  const loadHomeContent = async () => {
    try {
      const response = await siteContentService.getHomepage()
      setHomeContentDraft(normalizeHomeContent(response.data?.content || defaultHomeContent))
    } catch (error) {
      console.error('Error cargando portada editable:', error)
      setHomeContentDraft(normalizeHomeContent(defaultHomeContent))
    }
  }

  const loadSupportThread = async (threadId) => {
    if (!threadId) {
      setSelectedSupportThreadId(null)
      setSelectedSupportThread(null)
      setSupportMessages([])
      return
    }

    setSupportLoading(true)

    try {
      const response = await supportService.getThread(threadId)
      setSelectedSupportThreadId(threadId)
      setSelectedSupportThread(response.data?.thread || null)
      setSupportMessages(response.data?.messages || [])
    } catch (error) {
      console.error('Error cargando conversacion de soporte:', error)
    } finally {
      setSupportLoading(false)
    }
  }

  const loadSupportThreads = async (preferredThreadId) => {
    setSupportLoading(true)

    try {
      const response = await supportService.getThreads()
      const threads = response.data || []
      const nextThreadId = preferredThreadId || selectedSupportThreadId || threads[0]?.id || null

      setSupportThreads(threads)

      if (!nextThreadId) {
        setSelectedSupportThreadId(null)
        setSelectedSupportThread(null)
        setSupportMessages([])
        setSupportLoading(false)
        return
      }

      const detailResponse = await supportService.getThread(nextThreadId)
      setSelectedSupportThreadId(nextThreadId)
      setSelectedSupportThread(detailResponse.data?.thread || null)
      setSupportMessages(detailResponse.data?.messages || [])
    } catch (error) {
      console.error('Error cargando soporte admin:', error)
    } finally {
      setSupportLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
    loadProfile()
    loadHomeContent()
  }, [])

  useEffect(() => {
    if (tab !== 'support') return undefined

    loadSupportThreads().catch(() => {})

    const intervalId = window.setInterval(() => {
      loadSupportThreads(selectedSupportThreadId).catch(() => {})
    }, 15000)

    return () => window.clearInterval(intervalId)
  }, [tab, selectedSupportThreadId])

  const metrics = useMemo(() => ([
    { label: 'Visitas registradas', value: summary.metrics?.total_visits || 0, icon: Users },
    { label: 'Clientes creados', value: summary.metrics?.total_customers || 0, icon: UserCircle2 },
    { label: 'Modelos activos', value: summary.metrics?.total_products || 0, icon: ShoppingBag },
    { label: 'Pedidos pendientes', value: summary.metrics?.pending_orders || 0, icon: Package },
  ]), [summary])

  const filteredUsers = useMemo(() => {
    const term = userQuery.trim().toLowerCase()
    if (!term) return users
    return users.filter((user) =>
      [user.name, user.email, user.role].some((value) => String(value || '').toLowerCase().includes(term))
    )
  }, [users, userQuery])

  const filteredProducts = useMemo(() => {
    const term = productQuery.trim().toLowerCase()
    if (!term) return products
    return products.filter((product) =>
      [product.name, product.category, product.sku, product.material].some((value) => String(value || '').toLowerCase().includes(term))
    )
  }, [products, productQuery])

  const filteredOrders = useMemo(() => {
    const term = orderQuery.trim().toLowerCase()
    if (!term) return orders
    return orders.filter((order) =>
      [order.id, order.customer_name, order.customer_email, order.status, order.payment_status].some((value) => String(value || '').toLowerCase().includes(term))
    )
  }, [orders, orderQuery])

  const openCreateProductModal = () => {
    setEditingProductId(null)
    setProductForm(emptyProductForm)
    setImageError('')
    setShowProductModal(true)
  }

  const openEditProductModal = (product) => {
    setEditingProductId(product.id)
    setProductForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      stock: product.stock || '',
      image_url: product.image_url || '',
      category: product.category || '',
      material: product.material || '',
      colors: product.colors || '',
      sizes: product.sizes || '',
      sku: product.sku || '',
    })
    setImageError('')
    setShowProductModal(true)
  }

  const openCreateUserModal = () => {
    setEditingUserId(null)
    setUserForm(emptyUserForm)
    setShowUserModal(true)
  }

  const openEditUserModal = (user) => {
    setEditingUserId(user.id)
    setUserForm({ name: user.name || '', email: user.email || '', password: '', role: user.role || 'customer' })
    setShowUserModal(true)
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setImageError('Selecciona un archivo de imagen valido.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setImageError('La imagen debe pesar menos de 8 MB.')
      return
    }
    try {
      const dataUrl = await resizeImage(file)
      setProductForm((current) => ({ ...current, image_url: dataUrl }))
      setImageError('')
    } catch {
      setImageError('No se pudo cargar la imagen seleccionada.')
    }
  }

  const handleSaveProduct = async (event) => {
    event.preventDefault()
    setSavingProduct(true)
    try {
      const payload = { ...productForm, price: parseFloat(productForm.price), stock: parseInt(productForm.stock, 10) }
      if (editingProductId) await productService.update(editingProductId, payload)
      else await productService.create(payload)
      setShowProductModal(false)
      setProductForm(emptyProductForm)
      setEditingProductId(null)
      setImageError('')
      await loadAll()
    } catch (error) {
      alert(error.response?.data?.message || 'No se pudo guardar el producto')
    } finally {
      setSavingProduct(false)
    }
  }

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Seguro que deseas eliminar este producto?')) return
    try {
      await productService.delete(id)
      await loadAll()
    } catch (error) {
      alert(error.response?.data?.message || 'No se pudo eliminar el producto')
    }
  }

  const handleToggleProductVisibility = async (product) => {
    try {
      await adminService.updateProductVisibility(product.id, !Number(product.active))
      await loadAll()
    } catch (error) {
      alert(error.response?.data?.error || 'No se pudo cambiar la visibilidad del producto')
    }
  }

  const handleRoleChange = async (userId, role) => {
    try {
      await adminService.updateRole(userId, role)
      await loadAll()
    } catch (error) {
      alert(error.response?.data?.message || 'No se pudo actualizar el rol')
    }
  }

  const handleSaveUser = async (event) => {
    event.preventDefault()
    setSavingUser(true)
    try {
      const payload = { name: userForm.name.trim(), email: userForm.email.trim(), role: userForm.role }
      if (userForm.password.trim()) payload.password = userForm.password
      if (editingUserId) await adminService.updateUser(editingUserId, payload)
      else await adminService.createUser(payload)
      setShowUserModal(false)
      setEditingUserId(null)
      setUserForm(emptyUserForm)
      await loadAll()
    } catch (error) {
      alert(error.response?.data?.error || 'No se pudo guardar el usuario')
    } finally {
      setSavingUser(false)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Seguro que deseas eliminar este usuario?')) return
    try {
      await adminService.deleteUser(userId)
      await loadAll()
    } catch (error) {
      alert(error.response?.data?.error || 'No se pudo eliminar el usuario')
    }
  }

  const handleOrderUpdate = async (orderId, status, paymentStatus) => {
    try {
      await adminService.updateOrderStatus(orderId, { status, payment_status: paymentStatus })
      await loadAll()
    } catch (error) {
      alert(error.response?.data?.message || 'No se pudo actualizar el pedido')
    }
  }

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

  const handleSaveHomeContent = async (payload) => {
    setContentSaving(true)

    try {
      const response = await siteContentService.updateHomepage(payload)
      setHomeContentDraft(normalizeHomeContent(response.data?.content || payload))
      alert('La portada se actualizo correctamente.')
    } catch (error) {
      alert(error.response?.data?.error || 'No se pudo guardar la portada')
    } finally {
      setContentSaving(false)
    }
  }

  const handleSupportSelect = async (threadId) => {
    await loadSupportThread(threadId)
  }

  const handleSupportReply = async (message) => {
    if (!selectedSupportThreadId) return

    setSupportSending(true)

    try {
      await supportService.sendThreadMessage(selectedSupportThreadId, message)
      await loadSupportThreads(selectedSupportThreadId)
    } catch (error) {
      alert(error.response?.data?.error || 'No se pudo enviar la respuesta')
    } finally {
      setSupportSending(false)
    }
  }

  if (loading) {
    return <div className="section-shell px-1 py-24 text-center text-sm uppercase tracking-[0.3em] text-[var(--muted)]">Cargando panel administrativo</div>
  }

  return (
    <main className="pb-24 pt-2 sm:pb-20 sm:pt-4">
      <section className="section-shell px-1">
        <div className="overflow-hidden rounded-[28px] bg-white/82 p-5 shadow-[0_24px_60px_rgba(34,24,33,0.08)] sm:rounded-[36px] sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">Administracion completa</p>
              <h1 className="headline mt-3 text-3xl font-bold text-[var(--ink)] sm:text-4xl">Panel de Moda Engell</h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)] sm:text-base">Desde aqui controlas clientes registrados, visitas, inventario y pedidos.</p>
            </div>
            <div className="self-start rounded-[24px] fashion-dark px-5 py-4 text-white sm:self-auto sm:rounded-[28px]">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Facturacion total</p>
              <p className="mt-2 text-3xl font-extrabold">{money(summary.metrics?.revenue || 0)}</p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {[
              ['overview', 'Resumen'],
              ['content', 'Portada'],
              ['users', 'Usuarios'],
              ['products', 'Productos'],
              ['orders', 'Pedidos'],
              ['support', 'Soporte'],
              ['profile', 'Perfil'],
            ].map(([id, label]) => (
              <button key={id} onClick={() => changeTab(id)} className={`rounded-full px-5 py-3 text-sm font-semibold transition ${tab === id ? 'bg-[var(--ink)] text-white' : 'border border-[var(--line)] bg-white text-[var(--ink)]'}`}>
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
      {tab === 'overview' && (
        <section className="section-shell grid gap-6 px-1 py-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {metrics.map((item) => {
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
            <div className="rounded-[30px] border border-white/60 bg-white/84 p-6 shadow-[0_18px_48px_rgba(34,24,33,0.08)]">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Modelos mas visitados</p>
              <div className="mt-5 space-y-3">
                {summary.top_products?.map((product) => (
                  <div key={product.id} className="flex items-center justify-between gap-4 rounded-[22px] border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-4">
                    <div>
                      <p className="font-bold text-[var(--ink)]">{product.name}</p>
                      <p className="mt-1 text-sm text-[var(--muted)]">{product.category || 'Moda mujer'} | {money(product.price)} | stock {product.stock}</p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]"><Eye size={16} />{product.views_count} vistas</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="rounded-[30px] border border-white/60 bg-white/84 p-6 shadow-[0_18px_48px_rgba(34,24,33,0.08)]">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Clientes nuevos</p>
              <div className="mt-5 space-y-3">
                {summary.recent_users?.map((entry) => (
                  <div key={entry.id} className="rounded-[22px] border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-4">
                    <p className="font-bold text-[var(--ink)]">{entry.name}</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">{entry.email}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{entry.role} | {dateText(entry.created_at)}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[30px] border border-white/60 bg-white/84 p-6 shadow-[0_18px_48px_rgba(34,24,33,0.08)]">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Actividad reciente</p>
              <div className="mt-5 space-y-3">
                {summary.recent_visits?.map((visit) => (
                  <div key={visit.id} className="rounded-[22px] border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-4">
                    <p className="font-bold text-[var(--ink)]">/{visit.page}</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">{visit.visitor_name || 'Visitante anonimo'} {visit.visitor_email ? `| ${visit.visitor_email}` : ''}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Sesion {visit.session_id} | {dateText(visit.created_at)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {tab === 'content' && (
        <section className="section-shell px-1 py-6">
          <HomeContentEditor
            title="Portada de la tienda"
            subtitle="Edita el carrusel principal, los textos y las tarjetas inferiores. Los cambios se reflejan en el inicio sin tocar codigo."
            value={homeContentDraft}
            onChange={setHomeContentDraft}
            onSave={handleSaveHomeContent}
            saving={contentSaving}
          />
        </section>
      )}

      {tab === 'users' && (
        <section className="section-shell px-1 py-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[var(--ink)]">Usuarios creados</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">Administra perfiles, roles y accesos del sistema.</p>
            </div>
            <button onClick={openCreateUserModal} className="rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-deep)]"><UserPlus2 size={16} className="mr-2 inline" />Nuevo usuario</button>
          </div>
          <div className="rounded-[30px] border border-white/60 bg-white/84 p-6 shadow-[0_18px_48px_rgba(34,24,33,0.08)] overflow-auto">
            <div className="mb-4">
              <input
                value={userQuery}
                onChange={(event) => setUserQuery(event.target.value)}
                placeholder="Buscar por nombre, correo o rol"
                className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
            </div>
            <table className="mt-2 min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                  <th className="pb-3 pr-4">Nombre</th>
                  <th className="pb-3 pr-4">Correo</th>
                  <th className="pb-3 pr-4">Rol</th>
                  <th className="pb-3 pr-4">Registro</th>
                  <th className="pb-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((entry) => (
                  <tr key={entry.id} className="border-b border-[var(--line)] align-top">
                    <td className="py-4 pr-4 font-semibold text-[var(--ink)]">{entry.name}</td>
                    <td className="py-4 pr-4 text-[var(--muted)]">{entry.email}</td>
                    <td className="py-4 pr-4"><select value={entry.role} onChange={(event) => handleRoleChange(entry.id, event.target.value)} className="rounded-full border border-[var(--line)] bg-white px-4 py-2"><option value="customer">customer</option><option value="admin">admin</option></select></td>
                    <td className="py-4 pr-4 text-[var(--muted)]">{dateText(entry.created_at)}</td>
                    <td className="py-4"><div className="flex gap-2"><button onClick={() => openEditUserModal(entry)} className="rounded-full border border-[var(--line)] bg-white px-4 py-2 font-semibold text-[var(--ink)]">Editar</button><button onClick={() => handleDeleteUser(entry.id)} className="rounded-full border border-red-200 bg-red-50 px-4 py-2 font-semibold text-red-700">Eliminar</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'products' && (
        <section className="section-shell px-1 py-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[var(--ink)]">Catalogo administrable</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">Agrega o corrige los modelos que vas a vender.</p>
            </div>
            <button onClick={openCreateProductModal} className="rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-deep)]">Nuevo producto</button>
          </div>
          <div className="mb-5">
            <input
              value={productQuery}
              onChange={(event) => setProductQuery(event.target.value)}
              placeholder="Buscar por nombre, categoria, material o SKU"
              className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <article key={product.id} className="rounded-[28px] border border-white/60 bg-white/84 p-5 shadow-[0_18px_48px_rgba(34,24,33,0.08)]">
                <div className="rounded-[24px] bg-[linear-gradient(180deg,#f4bfd0,#fff1f6)] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">Moda Engell</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{product.category || 'Moda mujer'}</p>
                  <h3 className="mt-3 text-xl font-bold text-[var(--ink)]">{product.name}</h3>
                  <p className="mt-2 text-sm text-[var(--muted)]">{product.description}</p>
                  {product.image_url ? <p className="mt-3 truncate text-xs text-[var(--muted)]">Imagen cargada</p> : null}
                </div>
                <div className="mt-4 space-y-1 text-sm text-[var(--muted)]">
                  <p>{money(product.price)} | Stock {product.stock} | {Number(product.views_count || 0)} vistas</p>
                  <p>Material: {product.material || 'Tela premium'}</p>
                  <p>Tallas: {product.sizes || 'S, M, L'} | Colores: {product.colors || 'Negro, Rosado'}</p>
                  <p>Estado: {Number(product.active) ? 'Visible' : 'Oculto'} | SKU: {product.sku || 'Sin SKU'}</p>
                </div>
                <div className="mt-5 flex gap-3">
                  <button onClick={() => openEditProductModal(product)} className="flex-1 rounded-full border border-[var(--line)] bg-white px-4 py-3 font-semibold text-[var(--ink)]"><Edit2 size={16} className="inline mr-2" />Editar</button>
                  <button onClick={() => handleDeleteProduct(product.id)} className="flex-1 rounded-full border border-red-200 bg-red-50 px-4 py-3 font-semibold text-red-700"><Trash2 size={16} className="inline mr-2" />Eliminar</button>
                </div>
                <button
                  onClick={() => handleToggleProductVisibility(product)}
                  className={`mt-3 w-full rounded-full px-4 py-3 font-semibold transition ${Number(product.active) ? 'border border-amber-200 bg-amber-50 text-amber-700' : 'border border-emerald-200 bg-emerald-50 text-emerald-700'}`}
                >
                  {Number(product.active) ? 'Ocultar producto' : 'Mostrar producto'}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
      {tab === 'orders' && (
        <section className="section-shell px-1 py-6">
          <div className="rounded-[30px] border border-white/60 bg-white/84 p-6 shadow-[0_18px_48px_rgba(34,24,33,0.08)] overflow-auto">
            <h2 className="text-2xl font-bold text-[var(--ink)]">Pedidos por transferencia</h2>
            <div className="mb-4 mt-4">
              <input
                value={orderQuery}
                onChange={(event) => setOrderQuery(event.target.value)}
                placeholder="Buscar por pedido, cliente o estado"
                className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
            </div>
            <table className="mt-6 min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                  <th className="pb-3 pr-4">Pedido</th>
                  <th className="pb-3 pr-4">Cliente</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3 pr-4">Estado</th>
                  <th className="pb-3 pr-4">Pago</th>
                  <th className="pb-3">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-[var(--line)] align-top">
                    <td className="py-4 pr-4"><p className="font-semibold text-[var(--ink)]">#{order.id}</p><p className="mt-1 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{order.payment_method}</p></td>
                    <td className="py-4 pr-4"><p className="font-semibold text-[var(--ink)]">{order.customer_name}</p><p className="mt-1 text-[var(--muted)]">{order.customer_email}</p></td>
                    <td className="py-4 pr-4 font-semibold text-[var(--ink)]">{money(order.total_amount)}</td>
                    <td className="py-4 pr-4"><select value={order.status} onChange={(event) => handleOrderUpdate(order.id, event.target.value, order.payment_status)} className="rounded-full border border-[var(--line)] bg-white px-4 py-2"><option value="pending">pending</option><option value="confirmed">confirmed</option><option value="shipped">shipped</option><option value="delivered">delivered</option><option value="cancelled">cancelled</option></select></td>
                    <td className="py-4 pr-4"><select value={order.payment_status || 'pending'} onChange={(event) => handleOrderUpdate(order.id, order.status, event.target.value)} className="rounded-full border border-[var(--line)] bg-white px-4 py-2"><option value="pending">pending</option><option value="confirmed">confirmed</option></select></td>
                    <td className="py-4 text-[var(--muted)]">{dateText(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'support' && (
        <section className="section-shell px-1 py-6">
          <AdminSupportInbox
            threads={supportThreads}
            selectedThreadId={selectedSupportThreadId}
            onSelect={handleSupportSelect}
            thread={selectedSupportThread}
            messages={supportMessages}
            loading={supportLoading}
            sending={supportSending}
            onSend={handleSupportReply}
          />
        </section>
      )}

      {tab === 'profile' && (
        <section className="section-shell px-1 py-6">
          <ProfileEditorCard
            title="Perfil del administrador"
            subtitle="Actualiza tu foto, datos de acceso y la informacion visible en tu sesion."
            profile={profile}
            saving={profileSaving}
            onSave={handleSaveProfile}
          />
        </section>
      )}

      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-4">
          <div className="w-full max-w-xl rounded-[32px] bg-white p-5 shadow-[0_18px_48px_rgba(34,24,33,0.18)] sm:p-6">
            <div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Usuario</p><h3 className="mt-2 text-2xl font-bold text-[var(--ink)]">{editingUserId ? 'Editar perfil' : 'Nuevo usuario'}</h3></div><div className="rounded-2xl bg-[var(--accent-soft)] p-3 text-[var(--accent)]"><UserCircle2 size={18} /></div></div>
            <form onSubmit={handleSaveUser} className="mt-6 space-y-4">
              <input value={userForm.name} onChange={(event) => setUserForm((current) => ({ ...current, name: event.target.value }))} placeholder="Nombre completo" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" required />
              <input type="email" value={userForm.email} onChange={(event) => setUserForm((current) => ({ ...current, email: event.target.value }))} placeholder="Correo" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" required />
              <div className="grid gap-4 sm:grid-cols-2">
                <input type="password" value={userForm.password} onChange={(event) => setUserForm((current) => ({ ...current, password: event.target.value }))} placeholder={editingUserId ? 'Nueva contrasena (opcional)' : 'Contrasena temporal'} className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" required={!editingUserId} />
                <select value={userForm.role} onChange={(event) => setUserForm((current) => ({ ...current, role: event.target.value }))} className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]"><option value="customer">customer</option><option value="admin">admin</option></select>
              </div>
              <div className="flex gap-3"><button type="button" onClick={() => setShowUserModal(false)} className="flex-1 rounded-full border border-[var(--line)] bg-white px-5 py-3 font-semibold text-[var(--ink)]">Cancelar</button><button type="submit" disabled={savingUser} className="flex-1 rounded-full bg-[var(--ink)] px-5 py-3 font-semibold text-white transition hover:bg-[var(--brand-deep)] disabled:opacity-70">{savingUser ? 'Guardando...' : editingUserId ? 'Guardar perfil' : 'Crear usuario'}</button></div>
            </form>
          </div>
        </div>
      )}

      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[32px] bg-white p-5 shadow-[0_18px_48px_rgba(34,24,33,0.18)] sm:p-6">
            <div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Producto</p><h3 className="mt-2 text-2xl font-bold text-[var(--ink)]">{editingProductId ? 'Editar modelo' : 'Nuevo modelo'}</h3></div><div className="rounded-2xl bg-[var(--accent-soft)] p-3 text-[var(--accent)]"><ShieldCheck size={18} /></div></div>
            <form onSubmit={handleSaveProduct} className="mt-6 space-y-4">
              <input value={productForm.name} onChange={(event) => setProductForm((current) => ({ ...current, name: event.target.value }))} placeholder="Nombre del producto" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" required />
              <textarea value={productForm.description} onChange={(event) => setProductForm((current) => ({ ...current, description: event.target.value }))} placeholder="Descripcion comercial" className="h-28 w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" required />
              <div className="grid gap-4 sm:grid-cols-2"><input type="number" step="0.01" value={productForm.price} onChange={(event) => setProductForm((current) => ({ ...current, price: event.target.value }))} placeholder="Precio" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" required /><input type="number" value={productForm.stock} onChange={(event) => setProductForm((current) => ({ ...current, stock: event.target.value }))} placeholder="Stock" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" required /></div>
              <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
                <p className="text-sm font-semibold text-[var(--ink)]">Imagen de la prenda</p>
                <p className="mt-1 text-xs text-[var(--muted)]">Puedes subir una foto desde tu computadora o pegar una URL.</p>
                <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_220px] lg:items-start">
                  <div className="space-y-3"><input type="file" accept="image/*" onChange={handleImageUpload} className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm" /><input value={productForm.image_url} onChange={(event) => setProductForm((current) => ({ ...current, image_url: event.target.value }))} placeholder="O pega aqui la URL de la imagen" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" />{imageError ? <p className="text-sm text-red-600">{imageError}</p> : null}</div>
                  <div className="overflow-hidden rounded-[22px] border border-[var(--line)] bg-white">{productForm.image_url ? <img src={productForm.image_url} alt="Vista previa" className="h-44 w-full object-cover" /> : <div className="flex h-44 items-center justify-center px-4 text-center text-sm text-[var(--muted)]">Vista previa de la prenda</div>}</div>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2"><input value={productForm.category} onChange={(event) => setProductForm((current) => ({ ...current, category: event.target.value }))} placeholder="Categoria" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" /><input value={productForm.material} onChange={(event) => setProductForm((current) => ({ ...current, material: event.target.value }))} placeholder="Material" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" /></div>
              <div className="grid gap-4 sm:grid-cols-2"><input value={productForm.colors} onChange={(event) => setProductForm((current) => ({ ...current, colors: event.target.value }))} placeholder="Colores: Negro, Rosado" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" /><input value={productForm.sizes} onChange={(event) => setProductForm((current) => ({ ...current, sizes: event.target.value }))} placeholder="Tallas: S, M, L" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" /></div>
              <input value={productForm.sku} onChange={(event) => setProductForm((current) => ({ ...current, sku: event.target.value }))} placeholder="SKU" className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]" />
              <label className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-3 text-sm text-[var(--ink)]">
                <input
                  type="checkbox"
                  checked={productForm.active !== false}
                  onChange={(event) => setProductForm((current) => ({ ...current, active: event.target.checked }))}
                />
                Producto visible en tienda
              </label>
              <div className="sticky bottom-0 flex gap-3 rounded-[24px] bg-white/96 pt-2 backdrop-blur"><button type="button" onClick={() => setShowProductModal(false)} className="flex-1 rounded-full border border-[var(--line)] bg-white px-5 py-3 font-semibold text-[var(--ink)]">Cancelar</button><button type="submit" disabled={savingProduct} className="flex-1 rounded-full bg-[var(--ink)] px-5 py-3 font-semibold text-white transition hover:bg-[var(--brand-deep)] disabled:opacity-70">{savingProduct ? 'Guardando...' : editingProductId ? 'Guardar cambios' : 'Crear producto'}</button></div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}
