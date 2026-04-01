export const defaultHomeContent = {
  badge: 'Coleccion destacada',
  title: 'Moda Engell',
  subtitle: 'Vestidos, blusas y conjuntos para cada ocasion',
  description: 'Compra desde el celular con fotos claras, precios visibles y atencion directa por chat.',
  primaryCtaLabel: 'Ver catalogo',
  primaryCtaLink: '/products',
  secondaryCtaLabel: 'Ver novedades',
  secondaryCtaLink: '/products',
  notes: ['Compra por chat', 'Pago por transferencia', 'Atencion directa'],
  slides: [
    {
      tag: 'Vestidos',
      title: 'Vestidos midi y estampados',
      description: 'Modelos frescos para salidas, reuniones y fines de semana.',
      price: 'Desde $29.90',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
      caption: 'Nuevos modelos',
    },
    {
      tag: 'Blusas',
      title: 'Blusas y tops',
      description: 'Prendas faciles de combinar con jean, falda o pantalon.',
      price: 'Desde $18.90',
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
      caption: 'Para diario',
    },
    {
      tag: 'Conjuntos',
      title: 'Noche y salida',
      description: 'Opciones con mas presencia para cenas, eventos y ocasiones especiales.',
      price: 'Hasta -40%',
      image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80',
      caption: 'Mas buscado',
    },
  ],
  highlightCards: [
    { label: 'Vestidos', value: 'Midi, estampados y de salida' },
    { label: 'Blusas', value: 'Ligeras, satinadas y de manga larga' },
    { label: 'Conjuntos', value: 'Looks completos para salir mejor vestida' },
  ],
}

function normalizeText(value, fallback = '') {
  const text = String(value ?? '').trim()
  return text || fallback
}

function normalizeList(input, fallbackList, mapper) {
  const source = Array.isArray(input) ? input : []
  return fallbackList.map((fallbackItem, index) => mapper(source[index], fallbackItem))
}

export function normalizeHomeContent(input = {}) {
  return {
    badge: normalizeText(input.badge, defaultHomeContent.badge),
    title: normalizeText(input.title, defaultHomeContent.title),
    subtitle: normalizeText(input.subtitle, defaultHomeContent.subtitle),
    description: normalizeText(input.description, defaultHomeContent.description),
    primaryCtaLabel: normalizeText(input.primaryCtaLabel, defaultHomeContent.primaryCtaLabel),
    primaryCtaLink: normalizeText(input.primaryCtaLink, defaultHomeContent.primaryCtaLink),
    secondaryCtaLabel: normalizeText(input.secondaryCtaLabel, defaultHomeContent.secondaryCtaLabel),
    secondaryCtaLink: normalizeText(input.secondaryCtaLink, defaultHomeContent.secondaryCtaLink),
    notes: normalizeList(input.notes, defaultHomeContent.notes, (value, fallback) => normalizeText(value, fallback)),
    slides: normalizeList(input.slides, defaultHomeContent.slides, (value, fallback) => ({
      tag: normalizeText(value?.tag, fallback.tag),
      title: normalizeText(value?.title, fallback.title),
      description: normalizeText(value?.description, fallback.description),
      price: normalizeText(value?.price, fallback.price),
      image: normalizeText(value?.image, fallback.image),
      caption: normalizeText(value?.caption, fallback.caption),
    })),
    highlightCards: normalizeList(input.highlightCards, defaultHomeContent.highlightCards, (value, fallback) => ({
      label: normalizeText(value?.label, fallback.label),
      value: normalizeText(value?.value, fallback.value),
    })),
  }
}
