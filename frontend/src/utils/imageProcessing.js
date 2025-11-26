/**
 * Utilidades para procesamiento de imágenes y detección de contornos
 * Para convertir imágenes/SVG en geometría 3D extruida
 */

/**
 * Rasteriza una imagen a canvas y devuelve el contexto
 */
export const rasterizeImage = (imageUrl) => {
  return new Promise((resolve, reject) => {
    // Verificar si es una URL de blob o data URL (no requiere CORS)
    const isBlobOrDataUrl = imageUrl.startsWith('blob:') || imageUrl.startsWith('data:')
    
    const img = new Image()
    
    // Solo usar crossOrigin para URLs externas
    if (!isBlobOrDataUrl) {
      img.crossOrigin = 'anonymous'
    }
    
    img.onload = () => {
      try {
        // Verificar que la imagen tenga dimensiones válidas
        // Si tiene 0x0, probablemente es un error XML o una respuesta inválida
        if (img.width === 0 || img.height === 0) {
          // Si es una URL externa (no blob/data), probablemente es un error de acceso
          if (!isBlobOrDataUrl) {
            reject(new Error(`Error de acceso denegado: La URL "${imageUrl}" no se puede cargar o devolvió un error (posiblemente XML de error de AWS S3). Por favor, carga una imagen local usando el botón "Cargar Imagen" o verifica que el servidor permita CORS.`))
          } else {
            reject(new Error(`La imagen no tiene dimensiones válidas (${img.width}x${img.height}). Por favor, verifica que sea una imagen válida.`))
          }
          return
        }
        
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        
        // Configurar tamaño del canvas
        const maxSize = 1024
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1)
        
        canvas.width = img.width * scale
        canvas.height = img.height * scale
        
        // Dibujar imagen en canvas
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        
        resolve({ canvas, ctx, width: canvas.width, height: canvas.height, originalWidth: img.width, originalHeight: img.height })
      } catch (error) {
        reject(new Error(`Error al procesar la imagen: ${error.message}`))
      }
    }
    
    img.onerror = (error) => {
      // Detectar si es un error de CORS o acceso denegado
      let errorMessage = 'Error al cargar la imagen'
      
      if (!isBlobOrDataUrl) {
        // Intentar sin crossOrigin como fallback
        const imgFallback = new Image()
        imgFallback.onload = () => {
          try {
            // Verificar dimensiones válidas
            if (imgFallback.width === 0 || imgFallback.height === 0) {
              reject(new Error(`Error de acceso denegado: La URL "${imageUrl}" devolvió un error (posiblemente XML de error de AWS S3). Por favor, carga una imagen local usando el botón "Cargar Imagen".`))
              return
            }
            
            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d')
            
            const maxSize = 1024
            const scale = Math.min(maxSize / imgFallback.width, maxSize / imgFallback.height, 1)
            
            canvas.width = imgFallback.width * scale
            canvas.height = imgFallback.height * scale
            
            ctx.drawImage(imgFallback, 0, 0, canvas.width, canvas.height)
            
            resolve({ canvas, ctx, width: canvas.width, height: canvas.height, originalWidth: imgFallback.width, originalHeight: imgFallback.height })
          } catch (err) {
            reject(new Error(`Error de acceso denegado o CORS. La imagen no se puede procesar: ${err.message}`))
          }
        }
        
        imgFallback.onerror = () => {
          reject(new Error(`Error de acceso denegado o CORS. La imagen desde "${imageUrl}" no se puede cargar. Por favor, usa una imagen local o asegúrate de que el servidor permita CORS.`))
        }
        
        imgFallback.src = imageUrl
        return
      }
      
      reject(new Error(errorMessage))
    }
    
    img.src = imageUrl
  })
}

/**
 * Rasteriza un SVG (incluyendo texto) a canvas
 */
export const rasterizeSVG = (svgElement) => {
  return new Promise((resolve, reject) => {
    try {
      // Si es un string SVG, crear elemento
      let svg
      if (typeof svgElement === 'string') {
        const parser = new DOMParser()
        const doc = parser.parseFromString(svgElement, 'image/svg+xml')
        svg = doc.documentElement
      } else {
        svg = svgElement
      }
      
      // Obtener dimensiones del SVG
      const viewBox = svg.getAttribute('viewBox')
      let width = parseInt(svg.getAttribute('width')) || 400
      let height = parseInt(svg.getAttribute('height')) || 400
      
      if (viewBox) {
        const parts = viewBox.split(' ')
        width = parseInt(parts[2]) || width
        height = parseInt(parts[3]) || height
      }
      
      // Crear canvas
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      // Configurar tamaño del canvas
      const maxSize = 1024
      const scale = Math.min(maxSize / width, maxSize / height, 1)
      
      canvas.width = width * scale
      canvas.height = height * scale
      
      // Configurar fondo blanco
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      // Convertir SVG a imagen
      const svgData = new XMLSerializer().serializeToString(svg)
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
      const url = URL.createObjectURL(svgBlob)
      
      const img = new Image()
      img.onload = () => {
        // Dibujar SVG en canvas
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        URL.revokeObjectURL(url)
        
        resolve({ canvas, ctx, width: canvas.width, height: canvas.height, originalWidth: width, originalHeight: height })
      }
      
      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error('Error cargando SVG'))
      }
      
      img.src = url
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * Rasteriza un elemento SVG del DOM a canvas
 */
export const rasterizeSVGElement = (svgElement) => {
  return new Promise((resolve, reject) => {
    try {
      if (!svgElement || svgElement.tagName !== 'svg') {
        reject(new Error('Elemento no es un SVG'))
        return
      }
      
      // Clonar el SVG para no modificar el original
      const clonedSvg = svgElement.cloneNode(true)
      
      // Remover elementos de fondo del SVG si existen
      // 1. Remover atributo de fondo del SVG si existe
      const bgColor = clonedSvg.getAttribute('style')
      if (bgColor && (bgColor.includes('background') || bgColor.includes('fill'))) {
        clonedSvg.removeAttribute('style')
      }
      
      // 2. Buscar elementos rect que puedan ser fondos
      const rects = clonedSvg.querySelectorAll('rect')
      rects.forEach(rect => {
        const fill = rect.getAttribute('fill') || rect.style.fill || ''
        const fillColor = fill.toLowerCase().trim()
        
        // Si es blanco, negro o un color sólido, podría ser fondo
        const isSolidColor = fillColor === '#ffffff' || fillColor === '#fff' || fillColor === 'white' ||
                            fillColor === '#000000' || fillColor === '#000' || fillColor === 'black' ||
                            fillColor === '#f0f0f0' || fillColor === '#f5f5f5' || fillColor === '#e0e0e0' ||
                            /^#[0-9a-f]{6}$/i.test(fillColor) // Cualquier color hex sólido
        
        if (isSolidColor) {
          // Verificar si cubre todo o casi todo el SVG
          const x = parseFloat(rect.getAttribute('x') || 0)
          const y = parseFloat(rect.getAttribute('y') || 0)
          const w = parseFloat(rect.getAttribute('width') || 0)
          const h = parseFloat(rect.getAttribute('height') || 0)
          
          // Si el rect está cerca del origen y tiene dimensiones significativas, removerlo
          if (x <= 10 && y <= 10 && w > width * 0.5 && h > height * 0.5) {
            rect.remove()
          }
        }
      })
      
      // 3. Remover elementos path que sean fondos (si cubren toda el área)
      const paths = clonedSvg.querySelectorAll('path')
      paths.forEach(path => {
        const fill = path.getAttribute('fill') || path.style.fill || ''
        const fillColor = fill.toLowerCase().trim()
        
        const isSolidColor = fillColor === '#ffffff' || fillColor === '#fff' || fillColor === 'white' ||
                            fillColor === '#000000' || fillColor === '#000' || fillColor === 'black'
        
        if (isSolidColor) {
          // Si el path tiene un fill sólido y no tiene stroke, podría ser fondo
          const stroke = path.getAttribute('stroke') || path.style.stroke
          if (!stroke || stroke === 'none') {
            path.remove()
          }
        }
      })
      
      // Obtener dimensiones
      const viewBox = clonedSvg.getAttribute('viewBox')
      let width = parseInt(clonedSvg.getAttribute('width')) || 400
      let height = parseInt(clonedSvg.getAttribute('height')) || 400
      
      if (viewBox) {
        const parts = viewBox.split(' ')
        width = parseInt(parts[2]) || width
        height = parseInt(parts[3]) || height
      }
      
      // Asegurar que el SVG tenga dimensiones explícitas
      clonedSvg.setAttribute('width', width)
      clonedSvg.setAttribute('height', height)
      
      // Crear canvas
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      // Configurar tamaño del canvas
      const maxSize = 1024
      const scale = Math.min(maxSize / width, maxSize / height, 1)
      
      canvas.width = width * scale
      canvas.height = height * scale
      
      // Configurar fondo transparente para detectar mejor el fondo del SVG
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Convertir SVG a imagen
      const svgData = new XMLSerializer().serializeToString(clonedSvg)
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
      const url = URL.createObjectURL(svgBlob)
      
      const img = new Image()
      img.onload = () => {
        // Dibujar SVG en canvas
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        URL.revokeObjectURL(url)
        
        resolve({ canvas, ctx, width: canvas.width, height: canvas.height, originalWidth: width, originalHeight: height })
      }
      
      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error('Error cargando SVG'))
      }
      
      img.src = url
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * Detecta el color de fondo dominante en una imagen
 * Retorna el color RGB más común en los bordes de la imagen
 */
export const detectBackgroundColor = (imageData, sampleSize = 10) => {
  const data = imageData.data
  const width = imageData.width
  const height = imageData.height
  
  // Muestrear píxeles de los bordes
  const samples = []
  
  // Borde superior e inferior
  for (let x = 0; x < width; x += sampleSize) {
    // Superior
    const idx1 = (0 * width + x) * 4
    samples.push([data[idx1], data[idx1 + 1], data[idx1 + 2]])
    
    // Inferior
    const idx2 = ((height - 1) * width + x) * 4
    samples.push([data[idx2], data[idx2 + 1], data[idx2 + 2]])
  }
  
  // Borde izquierdo y derecho
  for (let y = 0; y < height; y += sampleSize) {
    // Izquierdo
    const idx1 = (y * width + 0) * 4
    samples.push([data[idx1], data[idx1 + 1], data[idx1 + 2]])
    
    // Derecho
    const idx2 = (y * width + (width - 1)) * 4
    samples.push([data[idx2], data[idx2 + 1], data[idx2 + 2]])
  }
  
  // Encontrar el color más común
  const colorMap = new Map()
  samples.forEach(([r, g, b]) => {
    // Reducir precisión para agrupar colores similares
    const key = `${Math.floor(r / 10) * 10},${Math.floor(g / 10) * 10},${Math.floor(b / 10) * 10}`
    colorMap.set(key, (colorMap.get(key) || 0) + 1)
  })
  
  // Encontrar el color más frecuente
  let maxCount = 0
  let dominantColor = [255, 255, 255] // Por defecto blanco
  
  colorMap.forEach((count, key) => {
    if (count > maxCount) {
      maxCount = count
      const [r, g, b] = key.split(',').map(Number)
      dominantColor = [r, g, b]
    }
  })
  
  return dominantColor
}

/**
 * Remueve un color de fondo específico de la imagen
 * Hace transparente los píxeles que coinciden con el color de fondo
 */
export const removeBackgroundColor = (imageData, backgroundColor, tolerance = 30) => {
  const data = imageData.data
  const [bgR, bgG, bgB] = backgroundColor
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    
    // Calcular distancia del color al fondo
    const distance = Math.sqrt(
      Math.pow(r - bgR, 2) + 
      Math.pow(g - bgG, 2) + 
      Math.pow(b - bgB, 2)
    )
    
    // Si el color es similar al fondo, hacerlo transparente
    if (distance <= tolerance) {
      data[i + 3] = 0 // Alpha = 0 (transparente)
    }
  }
  
  return imageData
}

/**
 * Detecta y remueve fondos unicolores (blanco u otros colores sólidos)
 */
export const removeSolidBackground = (imageData, options = {}) => {
  const {
    autoDetect = true,
    backgroundColor = null,
    tolerance = 30,
    minCoverage = 0.3 // Mínimo 30% de cobertura para considerar un fondo sólido
  } = options
  
  // Detectar color de fondo si no se especifica
  let bgColor = backgroundColor
  if (autoDetect && !bgColor) {
    bgColor = detectBackgroundColor(imageData)
  }
  
  if (!bgColor) {
    return imageData
  }
  
  // Verificar si el fondo cubre suficiente área
  const data = imageData.data
  const [bgR, bgG, bgB] = bgColor
  let matchingPixels = 0
  const totalPixels = data.length / 4
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    
    const distance = Math.sqrt(
      Math.pow(r - bgR, 2) + 
      Math.pow(g - bgG, 2) + 
      Math.pow(b - bgB, 2)
    )
    
    if (distance <= tolerance) {
      matchingPixels++
    }
  }
  
  const coverage = matchingPixels / totalPixels
  
  // Solo remover si el fondo cubre suficiente área
  if (coverage >= minCoverage) {
    return removeBackgroundColor(imageData, bgColor, tolerance)
  }
  
  return imageData
}

/**
 * Convierte imagen a escala de grises
 */
export const toGrayscale = (imageData) => {
  const data = imageData.data
  for (let i = 0; i < data.length; i += 4) {
    const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
    data[i] = gray
    data[i + 1] = gray
    data[i + 2] = gray
  }
  return imageData
}

/**
 * Aplica umbral para binarizar la imagen
 */
export const threshold = (imageData, thresholdValue = 128) => {
  const data = imageData.data
  for (let i = 0; i < data.length; i += 4) {
    const gray = data[i]
    const value = gray > thresholdValue ? 255 : 0
    data[i] = value
    data[i + 1] = value
    data[i + 2] = value
  }
  return imageData
}

/**
 * Detecta contornos usando el algoritmo de Marching Squares
 * Retorna un array de paths (contornos)
 */
export const detectContours = (imageData, thresholdValue = 128) => {
  const width = imageData.width
  const height = imageData.height
  const data = imageData.data
  
  // Crear mapa binario
  const binaryMap = new Array(width * height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const gray = data[idx]
      binaryMap[y * width + x] = gray > thresholdValue ? 1 : 0
    }
  }
  
  // Detectar bordes usando detección de bordes simple
  const edges = []
  const visited = new Set()
  
  // Buscar píxeles de borde (transición de 0 a 1 o viceversa)
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x
      const current = binaryMap[idx]
      
      // Verificar si es un borde
      const neighbors = [
        binaryMap[(y - 1) * width + x],     // arriba
        binaryMap[(y + 1) * width + x],     // abajo
        binaryMap[y * width + (x - 1)],    // izquierda
        binaryMap[y * width + (x + 1)]      // derecha
      ]
      
      const hasDifferentNeighbor = neighbors.some(n => n !== current)
      
      if (hasDifferentNeighbor && current === 1 && !visited.has(`${x},${y}`)) {
        // Seguir el contorno
        const contour = traceContour(x, y, binaryMap, width, height, visited)
        if (contour.length > 10) { // Filtrar contornos muy pequeños
          edges.push(contour)
        }
      }
    }
  }
  
  return edges
}

/**
 * Sigue un contorno desde un punto inicial
 */
const traceContour = (startX, startY, binaryMap, width, height, visited) => {
  const contour = []
  const directions = [
    [0, -1], [1, -1], [1, 0], [1, 1],
    [0, 1], [-1, 1], [-1, 0], [-1, -1]
  ]
  
  let x = startX
  let y = startY
  let direction = 0
  
  while (true) {
    const key = `${x},${y}`
    if (visited.has(key)) break
    visited.add(key)
    contour.push([x, y])
    
    // Buscar siguiente punto del contorno
    let found = false
    for (let i = 0; i < 8; i++) {
      const dir = (direction + i) % 8
      const [dx, dy] = directions[dir]
      const nx = x + dx
      const ny = y + dy
      
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const idx = ny * width + nx
        if (binaryMap[idx] === 1) {
          x = nx
          y = ny
          direction = (dir + 6) % 8 // Ajustar dirección
          found = true
          break
        }
      }
    }
    
    if (!found || (x === startX && y === startY && contour.length > 2)) {
      break
    }
    
    // Prevenir bucles infinitos
    if (contour.length > width * height) {
      break
    }
  }
  
  return contour
}

/**
 * Simplifica un contorno usando el algoritmo de Douglas-Peucker
 */
export const simplifyContour = (contour, tolerance = 2) => {
  if (contour.length <= 2) return contour
  
  // Encontrar el punto más lejano de la línea entre el primer y último punto
  let maxDistance = 0
  let maxIndex = 0
  
  const start = contour[0]
  const end = contour[contour.length - 1]
  
  for (let i = 1; i < contour.length - 1; i++) {
    const distance = pointToLineDistance(contour[i], start, end)
    if (distance > maxDistance) {
      maxDistance = distance
      maxIndex = i
    }
  }
  
  // Si la distancia máxima es mayor que la tolerancia, dividir recursivamente
  if (maxDistance > tolerance) {
    const left = simplifyContour(contour.slice(0, maxIndex + 1), tolerance)
    const right = simplifyContour(contour.slice(maxIndex), tolerance)
    return [...left.slice(0, -1), ...right]
  } else {
    return [start, end]
  }
}

/**
 * Calcula la distancia de un punto a una línea
 */
const pointToLineDistance = (point, lineStart, lineEnd) => {
  const A = point[0] - lineStart[0]
  const B = point[1] - lineStart[1]
  const C = lineEnd[0] - lineStart[0]
  const D = lineEnd[1] - lineStart[1]
  
  const dot = A * C + B * D
  const lenSq = C * C + D * D
  let param = -1
  
  if (lenSq !== 0) {
    param = dot / lenSq
  }
  
  let xx, yy
  
  if (param < 0) {
    xx = lineStart[0]
    yy = lineStart[1]
  } else if (param > 1) {
    xx = lineEnd[0]
    yy = lineEnd[1]
  } else {
    xx = lineStart[0] + param * C
    yy = lineStart[1] + param * D
  }
  
  const dx = point[0] - xx
  const dy = point[1] - yy
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * Convierte contornos a paths de Three.js Shape
 */
export const contoursToThreeShapes = (contours, width, height, scale = 1) => {
  const shapes = []
  
  for (const contour of contours) {
    if (contour.length < 3) continue
    
    // Normalizar coordenadas a -1 a 1
    const shape = new window.THREE.Shape()
    
    // Convertir coordenadas de canvas a coordenadas de Three.js
    const firstPoint = contour[0]
    const x = (firstPoint[0] / width) * 2 - 1
    const y = 1 - (firstPoint[1] / height) * 2 // Invertir Y
    shape.moveTo(x * scale, y * scale)
    
    for (let i = 1; i < contour.length; i++) {
      const point = contour[i]
      const x = (point[0] / width) * 2 - 1
      const y = 1 - (point[1] / height) * 2
      shape.lineTo(x * scale, y * scale)
    }
    
    shape.lineTo((firstPoint[0] / width) * 2 - 1, 1 - (firstPoint[1] / height) * 2)
    
    shapes.push(shape)
  }
  
  return shapes
}

/**
 * Procesa una imagen o SVG completo: rasteriza, detecta contornos y crea shapes
 */
export const processImageToShapes = async (imageUrlOrSVG, options = {}) => {
  const {
    thresholdValue = 128,
    simplifyTolerance = 2,
    scale = 1,
    invert = false,
    isSVG = false,
    svgElement = null
  } = options
  
  try {
    // 1. Rasterizar imagen o SVG
    let rasterized
    if (isSVG && svgElement) {
      rasterized = await rasterizeSVGElement(svgElement)
    } else if (isSVG) {
      rasterized = await rasterizeSVG(imageUrlOrSVG)
    } else {
      rasterized = await rasterizeImage(imageUrlOrSVG)
    }
    
    const { canvas, ctx, width, height } = rasterized
    
    // 2. Obtener datos de imagen
    let imageData = ctx.getImageData(0, 0, width, height)
    
    // 3. Remover fondo unicolor si es SVG o imagen con fondo sólido
    if (isSVG || options.removeBackground !== false) {
      imageData = removeSolidBackground(imageData, {
        autoDetect: true,
        tolerance: options.backgroundTolerance || 30,
        minCoverage: options.minBackgroundCoverage || 0.3
      })
      
      // Aplicar cambios al canvas
      ctx.putImageData(imageData, 0, 0)
      imageData = ctx.getImageData(0, 0, width, height)
    }
    
    // 4. Convertir a escala de grises
    imageData = toGrayscale(imageData)
    
    // 5. Aplicar umbral
    imageData = threshold(imageData, thresholdValue)
    
    // 6. Invertir si es necesario
    if (invert) {
      const data = imageData.data
      for (let i = 0; i < data.length; i += 4) {
        const value = 255 - data[i]
        data[i] = value
        data[i + 1] = value
        data[i + 2] = value
      }
    }
    
    // 7. Detectar contornos
    let contours = detectContours(imageData, thresholdValue)
    
    // 8. Simplificar contornos
    contours = contours.map(contour => simplifyContour(contour, simplifyTolerance))
    
    // 9. Filtrar contornos muy pequeños
    contours = contours.filter(contour => contour.length >= 3)
    
    // 10. Convertir a shapes de Three.js (si Three.js está disponible)
    let shapes = []
    if (window.THREE) {
      shapes = contoursToThreeShapes(contours, width, height, scale)
    }
    
    return {
      canvas,
      imageData,
      contours,
      shapes,
      width,
      height
    }
  } catch (error) {
    console.error('Error procesando imagen:', error)
    throw error
  }
}

