import React, { useEffect, useMemo, useState } from 'react'
import { Camera, KeyRound, Mail, Phone, Save, UserCircle2 } from 'lucide-react'
import { resizeImage } from '../utils/resizeImage'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  bio: '',
  avatar_url: '',
  password: '',
  confirmPassword: '',
}

export default function ProfileEditorCard({
  title = 'Mi perfil',
  subtitle = 'Edita tus datos personales y tu foto.',
  profile,
  saving = false,
  onSave,
}) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!profile) return

    setForm({
      name: profile.name || '',
      email: profile.email || '',
      phone: profile.phone || '',
      bio: profile.bio || '',
      avatar_url: profile.avatar_url || '',
      password: '',
      confirmPassword: '',
    })
  }, [profile?.id, profile?.updated_at, profile?.avatar_url, profile?.name, profile?.email, profile?.phone, profile?.bio])

  const initials = useMemo(() => {
    const parts = String(form.name || '').trim().split(/\s+/).filter(Boolean)
    return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'ME'
  }, [form.name])

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Selecciona una imagen valida.')
      return
    }

    try {
      const avatarUrl = await resizeImage(file)
      updateField('avatar_url', avatarUrl)
      setError('')
    } catch {
      setError('No se pudo cargar la imagen seleccionada.')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password && form.password !== form.confirmPassword) {
      setError('Las contrasenas no coinciden.')
      return
    }

    await onSave({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      bio: form.bio.trim(),
      avatar_url: form.avatar_url.trim(),
      password: form.password.trim(),
    })

    setForm((current) => ({ ...current, password: '', confirmPassword: '' }))
  }

  return (
    <section className="rounded-[32px] border border-white/60 bg-white/84 p-6 shadow-[0_18px_48px_rgba(34,24,33,0.08)] sm:p-7">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Perfil</p>
          <h2 className="headline mt-2 text-3xl font-bold text-[var(--ink)]">{title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4 rounded-[28px] bg-[var(--surface-strong)] px-5 py-4">
          {form.avatar_url ? (
            <img src={form.avatar_url} alt="Avatar" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-soft)] text-lg font-extrabold text-[var(--accent)]">
              {initials}
            </div>
          )}
          <div>
            <p className="font-bold text-[var(--ink)]">{form.name || 'Tu perfil'}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{profile?.role === 'admin' ? 'Administrador' : 'Cliente'}</p>
          </div>
        </div>
      </div>

      {error ? (
        <div className="mt-5 rounded-[22px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 grid gap-6 lg:grid-cols-[0.72fr_1fr]">
        <div className="space-y-4 rounded-[28px] border border-[var(--line)] bg-[var(--surface-strong)] p-5">
          <p className="text-sm font-semibold text-[var(--ink)]">Foto de perfil</p>
          <div className="overflow-hidden rounded-[26px] border border-[var(--line)] bg-white">
            {form.avatar_url ? (
              <img src={form.avatar_url} alt="Vista previa del perfil" className="h-64 w-full object-cover" />
            ) : (
              <div className="flex h-64 flex-col items-center justify-center gap-3 bg-[linear-gradient(180deg,#ffe8f0,#fff7fa)] text-center">
                <UserCircle2 size={42} className="text-[var(--accent)]" />
                <p className="max-w-[220px] text-sm text-[var(--muted)]">Sube una foto para personalizar tu panel y tus conversaciones.</p>
              </div>
            )}
          </div>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]">
            <Camera size={16} />
            Cargar imagen
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
          <input
            value={form.avatar_url}
            onChange={(event) => updateField('avatar_url', event.target.value)}
            placeholder="O pega aqui la URL de tu foto"
            className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]"
          />
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[var(--ink)]">Nombre completo</span>
            <input
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              required
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"><Mail size={16} />Correo</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"><Phone size={16} />Telefono</span>
              <input
                value={form.phone}
                onChange={(event) => updateField('phone', event.target.value)}
                placeholder="Opcional"
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[var(--ink)]">Bio breve</span>
            <textarea
              value={form.bio}
              onChange={(event) => updateField('bio', event.target.value)}
              placeholder="Cuentanos algo breve sobre ti o tu estilo."
              className="h-28 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"><KeyRound size={16} />Nueva contrasena</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => updateField('password', event.target.value)}
                placeholder="Solo si deseas cambiarla"
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[var(--ink)]">Confirmar contrasena</span>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(event) => updateField('confirmPassword', event.target.value)}
                placeholder="Repite la nueva contrasena"
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 font-semibold text-white transition hover:bg-[var(--brand-deep)] disabled:opacity-70"
          >
            <Save size={16} />
            {saving ? 'Guardando perfil...' : 'Guardar perfil'}
          </button>
        </div>
      </form>
    </section>
  )
}
