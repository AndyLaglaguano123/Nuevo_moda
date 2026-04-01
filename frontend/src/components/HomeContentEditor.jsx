import React, { useMemo, useState } from 'react'
import { ImagePlus, LayoutPanelTop, Save, Sparkles, X } from 'lucide-react'
import { normalizeHomeContent } from '../utils/homeContent'
import { resizeImage } from '../utils/resizeImage'

export default function HomeContentEditor({
  value,
  onChange,
  onSave,
  saving = false,
  onClose,
  title = 'Editar portada',
  subtitle = 'Cambia textos, botones e imagenes del carrusel sin tocar codigo.',
}) {
  const content = useMemo(() => normalizeHomeContent(value), [value])
  const [uploadingSlide, setUploadingSlide] = useState(null)
  const [error, setError] = useState('')

  const updateField = (field, nextValue) => {
    onChange({ ...content, [field]: nextValue })
  }

  const updateSlide = (slideIndex, field, nextValue) => {
    updateField(
      'slides',
      content.slides.map((slide, index) => (
        index === slideIndex ? { ...slide, [field]: nextValue } : slide
      ))
    )
  }

  const updateNote = (noteIndex, nextValue) => {
    updateField(
      'notes',
      content.notes.map((note, index) => (index === noteIndex ? nextValue : note))
    )
  }

  const updateHighlight = (cardIndex, field, nextValue) => {
    updateField(
      'highlightCards',
      content.highlightCards.map((card, index) => (
        index === cardIndex ? { ...card, [field]: nextValue } : card
      ))
    )
  }

  const handleImageUpload = async (slideIndex, event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Selecciona una imagen valida para el carrusel.')
      return
    }

    if (file.size > 8 * 1024 * 1024) {
      setError('La imagen debe pesar menos de 8 MB.')
      return
    }

    setUploadingSlide(slideIndex)

    try {
      const imageUrl = await resizeImage(file, 1600, 0.84)
      updateSlide(slideIndex, 'image', imageUrl)
      setError('')
    } catch {
      setError('No se pudo cargar la imagen seleccionada.')
    } finally {
      setUploadingSlide(null)
      event.target.value = ''
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSave(content)
  }

  return (
    <section className="rounded-[32px] border border-white/60 bg-white/92 p-5 shadow-[0_18px_48px_rgba(34,24,33,0.10)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            <LayoutPanelTop size={14} />
            Contenido editable
          </div>
          <h2 className="headline mt-3 text-3xl font-bold text-[var(--ink)]">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{subtitle}</p>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X size={16} />
            Cerrar
          </button>
        ) : null}
      </div>

      {error ? (
        <div className="mt-5 rounded-[22px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-[26px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
            <p className="text-sm font-semibold text-[var(--ink)]">Cabecera principal</p>
            <div className="mt-4 space-y-3">
              <input
                value={content.badge}
                onChange={(event) => updateField('badge', event.target.value)}
                placeholder="Etiqueta superior"
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
              <input
                value={content.title}
                onChange={(event) => updateField('title', event.target.value)}
                placeholder="Titulo principal"
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
              <input
                value={content.subtitle}
                onChange={(event) => updateField('subtitle', event.target.value)}
                placeholder="Subtitulo"
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
              <textarea
                value={content.description}
                onChange={(event) => updateField('description', event.target.value)}
                placeholder="Descripcion principal"
                className="h-32 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="rounded-[26px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
            <p className="text-sm font-semibold text-[var(--ink)]">Botones y mensajes rapidos</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                value={content.primaryCtaLabel}
                onChange={(event) => updateField('primaryCtaLabel', event.target.value)}
                placeholder="Texto boton principal"
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
              <input
                value={content.primaryCtaLink}
                onChange={(event) => updateField('primaryCtaLink', event.target.value)}
                placeholder="Ruta boton principal"
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
              <input
                value={content.secondaryCtaLabel}
                onChange={(event) => updateField('secondaryCtaLabel', event.target.value)}
                placeholder="Texto boton secundario"
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
              <input
                value={content.secondaryCtaLink}
                onChange={(event) => updateField('secondaryCtaLink', event.target.value)}
                placeholder="Ruta boton secundario"
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {content.notes.map((note, index) => (
                <input
                  key={`note-${index + 1}`}
                  value={note}
                  onChange={(event) => updateNote(index, event.target.value)}
                  placeholder={`Nota ${index + 1}`}
                  className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-[var(--line)] bg-[linear-gradient(180deg,#fffaf9,#fff4f6)] p-4 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            <Sparkles size={14} />
            Carrusel principal
          </div>
          <div className="mt-4 space-y-5">
            {content.slides.map((slide, index) => (
              <div key={`slide-${index + 1}`} className="rounded-[26px] border border-white/70 bg-white/90 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[var(--ink)]">Slide {index + 1}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">Puedes cambiar titulo, precio, imagen y texto.</p>
                  </div>
                  <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                    {slide.tag || `Slide ${index + 1}`}
                  </span>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      value={slide.caption}
                      onChange={(event) => updateSlide(index, 'caption', event.target.value)}
                      placeholder="Etiqueta pequena"
                      className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                    />
                    <input
                      value={slide.tag}
                      onChange={(event) => updateSlide(index, 'tag', event.target.value)}
                      placeholder="Categoria"
                      className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                    />
                    <input
                      value={slide.title}
                      onChange={(event) => updateSlide(index, 'title', event.target.value)}
                      placeholder="Titulo de la prenda"
                      className="sm:col-span-2 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                    />
                    <textarea
                      value={slide.description}
                      onChange={(event) => updateSlide(index, 'description', event.target.value)}
                      placeholder="Descripcion del slide"
                      className="sm:col-span-2 h-28 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                    />
                    <input
                      value={slide.price}
                      onChange={(event) => updateSlide(index, 'price', event.target.value)}
                      placeholder="Precio o promo"
                      className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                    />
                    <input
                      value={slide.image}
                      onChange={(event) => updateSlide(index, 'image', event.target.value)}
                      placeholder="URL de imagen"
                      className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="overflow-hidden rounded-[24px] border border-[var(--line)] bg-[linear-gradient(180deg,#f7e2e8,#fff7f8)]">
                      {slide.image ? (
                        <img src={slide.image} alt={slide.title} className="h-64 w-full object-cover" />
                      ) : (
                        <div className="flex h-64 items-center justify-center px-4 text-center text-sm text-[var(--muted)]">
                          Vista previa del slide
                        </div>
                      )}
                    </div>
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]">
                      <ImagePlus size={16} />
                      {uploadingSlide === index ? 'Subiendo imagen...' : 'Cargar imagen'}
                      <input type="file" accept="image/*" onChange={(event) => handleImageUpload(index, event)} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[26px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
          <p className="text-sm font-semibold text-[var(--ink)]">Tarjetas inferiores</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {content.highlightCards.map((card, index) => (
              <div key={`card-${index + 1}`} className="rounded-[22px] border border-[var(--line)] bg-white p-4">
                <input
                  value={card.label}
                  onChange={(event) => updateHighlight(index, 'label', event.target.value)}
                  placeholder="Titulo"
                  className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                />
                <textarea
                  value={card.value}
                  onChange={(event) => updateHighlight(index, 'value', event.target.value)}
                  placeholder="Texto"
                  className="mt-3 h-24 w-full rounded-2xl border border-[var(--line)] px-4 py-3 outline-none transition focus:border-[var(--accent)]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 font-semibold text-white transition hover:bg-[var(--brand-deep)] disabled:opacity-70"
          >
            <Save size={16} />
            {saving ? 'Guardando portada...' : 'Guardar portada'}
          </button>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-full border border-[var(--line)] bg-white px-6 py-3 font-semibold text-[var(--ink)]"
            >
              Cancelar
            </button>
          ) : null}
        </div>
      </form>
    </section>
  )
}
