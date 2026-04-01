import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Pencil } from 'lucide-react'
import { siteContentService } from '../services/api'
import HomeContentEditor from './HomeContentEditor'
import { defaultHomeContent, normalizeHomeContent } from '../utils/homeContent'

function ActionLink({ href, className, children }) {
  const target = String(href || '').trim() || '/products'
  const isExternal = /^https?:\/\//i.test(target)

  if (isExternal) {
    return <a href={target} className={className}>{children}</a>
  }

  return <Link to={target} className={className}>{children}</Link>
}

export default function HomeHeroCarousel({ user }) {
  const [homeContent, setHomeContent] = useState(() => normalizeHomeContent(defaultHomeContent))
  const [editorDraft, setEditorDraft] = useState(() => normalizeHomeContent(defaultHomeContent))
  const [savingContent, setSavingContent] = useState(false)
  const [showEditor, setShowEditor] = useState(false)
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const loadHomeContent = async () => {
      try {
        const response = await siteContentService.getHomepage()
        const nextContent = normalizeHomeContent(response.data?.content || defaultHomeContent)
        setHomeContent(nextContent)
        setEditorDraft(nextContent)
      } catch (error) {
        console.error('Error cargando portada:', error)
        setHomeContent(normalizeHomeContent(defaultHomeContent))
        setEditorDraft(normalizeHomeContent(defaultHomeContent))
      }
    }

    loadHomeContent()
  }, [])

  useEffect(() => {
    const totalSlides = homeContent.slides?.length || 0
    if (!totalSlides) {
      setActiveSlide(0)
      return
    }

    setActiveSlide((current) => (current >= totalSlides ? 0 : current))
  }, [homeContent.slides])

  useEffect(() => {
    if ((homeContent.slides?.length || 0) < 2) return undefined

    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % homeContent.slides.length)
    }, 5500)

    return () => window.clearInterval(intervalId)
  }, [homeContent.slides])

  const slides = homeContent.slides || []
  const activeSlideData = slides[activeSlide] || defaultHomeContent.slides[0]

  const openEditor = () => {
    setEditorDraft(normalizeHomeContent(homeContent))
    setShowEditor(true)
  }

  const closeEditor = () => {
    setShowEditor(false)
    setEditorDraft(normalizeHomeContent(homeContent))
  }

  const handleSaveHomeContent = async (payload) => {
    setSavingContent(true)

    try {
      const response = await siteContentService.updateHomepage(payload)
      const nextContent = normalizeHomeContent(response.data?.content || payload)
      setHomeContent(nextContent)
      setEditorDraft(nextContent)
      setShowEditor(false)
    } catch (error) {
      alert(error.response?.data?.error || 'No se pudo guardar la portada')
    } finally {
      setSavingContent(false)
    }
  }

  const goToPreviousSlide = () => {
    setActiveSlide((current) => (current === 0 ? slides.length - 1 : current - 1))
  }

  const goToNextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length)
  }

  return (
    <>
      <section className="section-shell px-1 pt-4">
        <div className="relative overflow-hidden rounded-[34px] bg-[#ddd3cb] shadow-[0_30px_80px_rgba(34,24,33,0.16)] sm:rounded-[40px]">
          <div className="absolute inset-0">
            {slides.map((slide, index) => (
              <div
                key={`${slide.title}-${index}`}
                className={`absolute inset-0 transition-opacity duration-700 ${activeSlide === index ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
              >
                <img src={slide.image} alt={slide.title} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(23,20,18,0.28)_0%,rgba(23,20,18,0.08)_28%,rgba(23,20,18,0.42)_100%)]" />
              </div>
            ))}
          </div>

          <div className="relative flex min-h-[560px] flex-col justify-between p-5 text-white sm:min-h-[660px] sm:p-7 lg:min-h-[760px] lg:p-10">
            <div className="flex items-start justify-between gap-4">
              <div className="inline-flex items-center rounded-full border border-white/30 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-white/92 sm:text-xs">
                {homeContent.badge}
              </div>
              {user?.role === 'admin' ? (
                <button
                  type="button"
                  onClick={openEditor}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/20 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-black/35"
                >
                  <Pencil size={16} />
                  Editar portada
                </button>
              ) : null}
            </div>

            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/82 sm:text-sm">
                {activeSlideData.tag}
              </p>
              <h1 className="headline mt-4 text-5xl font-bold leading-[0.92] text-white sm:text-6xl lg:text-[6rem]">
                {homeContent.title}
              </h1>
              <p className="mt-4 max-w-2xl text-sm font-semibold uppercase tracking-[0.18em] text-white/84 sm:text-base">
                {homeContent.subtitle}
              </p>
              <h2 className="headline mt-5 max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-[4.4rem]">
                {activeSlideData.title}
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/88 sm:text-base">
                {activeSlideData.description || homeContent.description}
              </p>
              <div className="mt-5 rounded-full border border-white/24 bg-white/10 px-5 py-2 text-sm font-semibold text-white backdrop-blur">
                {activeSlideData.price}
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <ActionLink href={homeContent.primaryCtaLink} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-[var(--ink)] transition hover:bg-[#f5ede8]">
                  {homeContent.primaryCtaLabel}
                  <ArrowRight size={18} />
                </ActionLink>
                <ActionLink href={homeContent.secondaryCtaLink} className="inline-flex items-center gap-2 rounded-full border border-white/36 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur transition hover:bg-white/16">
                  {homeContent.secondaryCtaLabel}
                </ActionLink>
              </div>
              <div className="mt-7 flex flex-wrap justify-center gap-2">
                {homeContent.notes.map((note) => (
                  <span key={note} className="rounded-full border border-white/22 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/88 sm:text-xs">
                    {note}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="text-xs font-semibold uppercase tracking-[0.26em] text-white/75">
                  {activeSlideData.caption}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goToPreviousSlide}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/28 bg-black/20 text-white backdrop-blur transition hover:bg-black/35"
                    aria-label="Slide anterior"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={goToNextSlide}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/28 bg-black/20 text-white backdrop-blur transition hover:bg-black/35"
                    aria-label="Slide siguiente"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-1">
                {slides.map((slide, index) => (
                  <button
                    key={`preview-${slide.title}-${index}`}
                    type="button"
                    onClick={() => setActiveSlide(index)}
                    className={`min-w-[220px] flex-1 overflow-hidden rounded-[24px] border text-left transition ${activeSlide === index ? 'border-white/70 bg-white/20 shadow-[0_20px_40px_rgba(16,12,10,0.16)]' : 'border-white/16 bg-black/16 hover:bg-black/24'}`}
                  >
                    <div className="grid min-h-[112px] grid-cols-[90px_1fr]">
                      <img src={slide.image} alt={slide.title} className="h-full w-full object-cover" />
                      <div className="p-3 text-white">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">{slide.tag}</p>
                        <p className="mt-2 text-lg font-semibold leading-6">{slide.title}</p>
                        <p className="mt-2 text-xs text-white/72">{slide.price}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell px-1 py-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {homeContent.highlightCards.map((item) => (
            <article key={item.label} className="rounded-[28px] border border-white/60 bg-white/86 p-5 shadow-[0_18px_48px_rgba(34,24,33,0.08)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">{item.label}</p>
              <p className="mt-3 text-lg font-bold leading-7 text-[var(--ink)]">{item.value}</p>
            </article>
          ))}
        </div>
      </section>

      {showEditor ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/55 p-3 sm:p-4">
          <div className="mx-auto w-full max-w-6xl py-4">
            <HomeContentEditor
              title="Editar portada principal"
              subtitle="Esta version prioriza imagen grande, menos texto y una experiencia mas cercana a una marca de moda premium."
              value={editorDraft}
              onChange={setEditorDraft}
              onSave={handleSaveHomeContent}
              saving={savingContent}
              onClose={closeEditor}
            />
          </div>
        </div>
      ) : null}
    </>
  )
}
