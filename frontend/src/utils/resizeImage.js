export function resizeImage(file, maxSize = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      const image = new Image()

      image.onload = () => {
        const ratio = Math.min(maxSize / image.width, maxSize / image.height, 1)
        const width = Math.round(image.width * ratio)
        const height = Math.round(image.height * ratio)
        const canvas = document.createElement('canvas')

        canvas.width = width
        canvas.height = height

        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('No se pudo procesar la imagen'))
          return
        }

        context.drawImage(image, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }

      image.onerror = reject
      image.src = reader.result
    }

    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
