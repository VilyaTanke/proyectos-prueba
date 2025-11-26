/**
 * Sistema de análisis de diseño para imágenes SVG/PNG
 * Detecta características de diseño para generar animaciones inteligentes
 */

/**
 * Analiza una imagen y detecta sus características de diseño
 */
export const analyzeDesign = async (imageUrl, svgElement = null) => {
  try {
    const isSVG = !!svgElement
    
    // Rasterizar imagen o SVG
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    let imageData, width, height
    
    if (isSVG && svgElement) {
      // Procesar SVG
      const viewBox = svgElement.getAttribute('viewBox')
      width = parseInt(svgElement.getAttribute('width')) || 400
      height = parseInt(svgElement.getAttribute('height')) || 400
      
      if (viewBox) {
        const parts = viewBox.split(' ')
        width = parseInt(parts[2]) || width
        height = parseInt(parts[3]) || height
      }
      
      canvas.width = width
      canvas.height = height
      
      const svgData = new XMLSerializer().serializeToString(svgElement)
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
      const url = URL.createObjectURL(svgBlob)
      
      const img = new Image()
      await new Promise((resolve, reject) => {
        img.onload = () => {
          ctx.drawImage(img, 0, 0, width, height)
          URL.revokeObjectURL(url)
          resolve()
        }
        img.onerror = reject
        img.src = url
      })
      
      imageData = ctx.getImageData(0, 0, width, height)
    } else {
      // Procesar imagen
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      await new Promise((resolve, reject) => {
        img.onload = () => {
          width = img.width
          height = img.height
          canvas.width = width
          canvas.height = height
          ctx.drawImage(img, 0, 0, width, height)
          resolve()
        }
        img.onerror = reject
        img.src = imageUrl
      })
      
      imageData = ctx.getImageData(0, 0, width, height)
    }
    
    // Calcular bounding box primero para recortar el área de trabajo
    const boundingBox = calculateBoundingBox(imageData)
    
    // Recortar imageData al bounding box para análisis más preciso
    const croppedImageData = cropImageData(imageData, boundingBox)
    
    // Analizar características usando el área recortada
    const analysis = {
      width: boundingBox.width,
      height: boundingBox.height,
      originalWidth: width,
      originalHeight: height,
      contours: detectContours(croppedImageData),
      colorRegions: detectColorRegions(croppedImageData),
      shapes: detectShapes(croppedImageData),
      symmetry: detectSymmetry(croppedImageData),
      center: { 
        x: boundingBox.center.x, 
        y: boundingBox.center.y 
      },
      boundingBox: {
        x: 0,
        y: 0,
        width: boundingBox.width,
        height: boundingBox.height,
        center: {
          x: boundingBox.width / 2,
          y: boundingBox.height / 2
        }
      },
      complexity: calculateComplexity(croppedImageData),
      dominantColors: extractDominantColors(croppedImageData),
      offset: {
        x: boundingBox.x,
        y: boundingBox.y
      }
    }
    
    return analysis
  } catch (error) {
    console.error('Error analizando diseño:', error)
    throw error
  }
}

/**
 * Recorta imageData al bounding box
 */
function cropImageData(imageData, boundingBox) {
  const { data, width, height } = imageData
  const { x, y, width: boxWidth, height: boxHeight } = boundingBox
  
  const croppedCanvas = document.createElement('canvas')
  croppedCanvas.width = boxWidth
  croppedCanvas.height = boxHeight
  const croppedCtx = croppedCanvas.getContext('2d')
  
  const croppedData = croppedCtx.createImageData(boxWidth, boxHeight)
  
  for (let cy = 0; cy < boxHeight; cy++) {
    for (let cx = 0; cx < boxWidth; cx++) {
      const srcX = x + cx
      const srcY = y + cy
      
      if (srcX >= 0 && srcX < width && srcY >= 0 && srcY < height) {
        const srcIndex = (srcY * width + srcX) * 4
        const dstIndex = (cy * boxWidth + cx) * 4
        
        croppedData.data[dstIndex] = data[srcIndex]
        croppedData.data[dstIndex + 1] = data[srcIndex + 1]
        croppedData.data[dstIndex + 2] = data[srcIndex + 2]
        croppedData.data[dstIndex + 3] = data[srcIndex + 3]
      }
    }
  }
  
  return croppedData
}

/**
 * Detecta contornos en la imagen
 */
function detectContours(imageData) {
  const { data, width, height } = imageData
  const contours = []
  const visited = new Set()
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4
      const alpha = data[index + 3]
      
      if (alpha > 128 && !visited.has(`${x},${y}`)) {
        // Encontrar contorno
        const contour = traceContour(x, y, data, width, height, visited)
        if (contour.length > 10) {
          contours.push(contour)
        }
      }
    }
  }
  
  return contours
}

/**
 * Traza un contorno desde un punto inicial
 */
function traceContour(startX, startY, data, width, height, visited) {
  const contour = []
  const stack = [[startX, startY]]
  
  while (stack.length > 0) {
    const [x, y] = stack.pop()
    const key = `${x},${y}`
    
    if (visited.has(key) || x < 0 || x >= width || y < 0 || y >= height) {
      continue
    }
    
    const index = (y * width + x) * 4
    const alpha = data[index + 3]
    
    if (alpha > 128) {
      visited.add(key)
      contour.push({ x, y })
      
      // Agregar vecinos
      stack.push([x + 1, y])
      stack.push([x - 1, y])
      stack.push([x, y + 1])
      stack.push([x, y - 1])
    }
  }
  
  return contour
}

/**
 * Detecta regiones de color en la imagen
 */
function detectColorRegions(imageData) {
  const { data, width, height } = imageData
  const regions = []
  const visited = new Set()
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4
      const r = data[index]
      const g = data[index + 1]
      const b = data[index + 2]
      const alpha = data[index + 3]
      
      if (alpha > 128 && !visited.has(`${x},${y}`)) {
        const color = `rgb(${r},${g},${b})`
        const region = floodFill(x, y, r, g, b, data, width, height, visited, 30)
        if (region.points.length > 50) {
          regions.push({
            color,
            points: region.points,
            center: region.center,
            area: region.points.length
          })
        }
      }
    }
  }
  
  return regions.sort((a, b) => b.area - a.area)
}

/**
 * Relleno por inundación para detectar regiones
 */
function floodFill(startX, startY, targetR, targetG, targetB, data, width, height, visited, tolerance) {
  const points = []
  const stack = [[startX, startY]]
  let sumX = 0, sumY = 0
  
  while (stack.length > 0) {
    const [x, y] = stack.pop()
    const key = `${x},${y}`
    
    if (visited.has(key) || x < 0 || x >= width || y < 0 || y >= height) {
      continue
    }
    
    const index = (y * width + x) * 4
    const r = data[index]
    const g = data[index + 1]
    const b = data[index + 2]
    const alpha = data[index + 3]
    
    if (alpha > 128 && 
        Math.abs(r - targetR) <= tolerance &&
        Math.abs(g - targetG) <= tolerance &&
        Math.abs(b - targetB) <= tolerance) {
      visited.add(key)
      points.push({ x, y })
      sumX += x
      sumY += y
      
      stack.push([x + 1, y])
      stack.push([x - 1, y])
      stack.push([x, y + 1])
      stack.push([x, y - 1])
    }
  }
  
  return {
    points,
    center: points.length > 0 ? {
      x: sumX / points.length,
      y: sumY / points.length
    } : { x: startX, y: startY }
  }
}

/**
 * Detecta formas geométricas en la imagen
 */
function detectShapes(imageData) {
  const contours = detectContours(imageData)
  const shapes = []
  
  contours.forEach(contour => {
    if (contour.length < 3) return
    
    // Calcular propiedades de la forma
    const center = calculateCenter(contour)
    const radius = calculateRadius(contour, center)
    const aspectRatio = calculateAspectRatio(contour)
    const circularity = calculateCircularity(contour, center, radius)
    
    let shapeType = 'complex'
    
    if (circularity > 0.8) {
      shapeType = 'circle'
    } else if (aspectRatio > 0.8 && aspectRatio < 1.2) {
      shapeType = 'square'
    } else if (aspectRatio > 2 || aspectRatio < 0.5) {
      shapeType = 'line'
    } else if (aspectRatio > 1.2) {
      shapeType = 'rectangle'
    }
    
    shapes.push({
      type: shapeType,
      center,
      radius,
      points: contour,
      area: contour.length,
      circularity,
      aspectRatio
    })
  })
  
  return shapes
}

/**
 * Detecta simetría en la imagen
 */
function detectSymmetry(imageData) {
  const { width, height } = imageData
  const centerX = width / 2
  const centerY = height / 2
  
  // Verificar simetría horizontal
  let horizontalSymmetry = 0
  let verticalSymmetry = 0
  
  const sampleSize = Math.min(100, width, height)
  const step = Math.max(1, Math.floor(Math.min(width, height) / sampleSize))
  
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < centerX; x += step) {
      const leftIndex = (y * width + x) * 4
      const rightIndex = (y * width + (width - x - 1)) * 4
      
      const leftAlpha = imageData.data[leftIndex + 3]
      const rightAlpha = imageData.data[rightIndex + 3]
      
      if (Math.abs(leftAlpha - rightAlpha) < 10) {
        horizontalSymmetry++
      }
    }
  }
  
  for (let y = 0; y < centerY; y += step) {
    for (let x = 0; x < width; x += step) {
      const topIndex = (y * width + x) * 4
      const bottomIndex = ((height - y - 1) * width + x) * 4
      
      const topAlpha = imageData.data[topIndex + 3]
      const bottomAlpha = imageData.data[bottomIndex + 3]
      
      if (Math.abs(topAlpha - bottomAlpha) < 10) {
        verticalSymmetry++
      }
    }
  }
  
  const totalSamples = (centerX / step) * (height / step) + (centerY / step) * (width / step)
  const symmetryScore = (horizontalSymmetry + verticalSymmetry) / totalSamples
  
  return {
    horizontal: horizontalSymmetry / ((centerX / step) * (height / step)),
    vertical: verticalSymmetry / ((centerY / step) * (width / step)),
    overall: symmetryScore
  }
}

/**
 * Calcula la caja delimitadora solo del diseño visible (sin espacios vacíos)
 */
function calculateBoundingBox(imageData) {
  const { data, width, height } = imageData
  let minX = width, minY = height, maxX = 0, maxY = 0
  let foundPixel = false
  
  // Buscar solo píxeles con contenido visible (alpha > umbral)
  const alphaThreshold = 50 // Umbral más estricto para evitar espacios vacíos
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4
      const alpha = data[index + 3]
      
      // Solo considerar píxeles con contenido visible
      if (alpha > alphaThreshold) {
        foundPixel = true
        minX = Math.min(minX, x)
        minY = Math.min(minY, y)
        maxX = Math.max(maxX, x)
        maxY = Math.max(maxY, y)
      }
    }
  }
  
  // Si no se encontraron píxeles, usar dimensiones completas
  if (!foundPixel) {
    minX = 0
    minY = 0
    maxX = width
    maxY = height
  }
  
  // Agregar un pequeño padding para evitar cortes
  const padding = 2
  minX = Math.max(0, minX - padding)
  minY = Math.max(0, minY - padding)
  maxX = Math.min(width, maxX + padding)
  maxY = Math.min(height, maxY + padding)
  
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
    center: {
      x: (minX + maxX) / 2,
      y: (minY + maxY) / 2
    }
  }
}

/**
 * Calcula la complejidad del diseño
 */
function calculateComplexity(imageData) {
  const contours = detectContours(imageData)
  const totalPoints = contours.reduce((sum, c) => sum + c.length, 0)
  const avgContourLength = contours.length > 0 ? totalPoints / contours.length : 0
  
  return {
    contourCount: contours.length,
    totalPoints,
    avgContourLength,
    complexity: Math.min(1, (contours.length * avgContourLength) / 10000)
  }
}

/**
 * Extrae colores dominantes
 */
function extractDominantColors(imageData, count = 5) {
  const { data, width, height } = imageData
  const colorMap = new Map()
  
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const index = (y * width + x) * 4
      const alpha = data[index + 3]
      
      if (alpha > 128) {
        const r = Math.floor(data[index] / 32) * 32
        const g = Math.floor(data[index + 1] / 32) * 32
        const b = Math.floor(data[index + 2] / 32) * 32
        const key = `${r},${g},${b}`
        
        colorMap.set(key, (colorMap.get(key) || 0) + 1)
      }
    }
  }
  
  const sortedColors = Array.from(colorMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([key, count]) => {
      const [r, g, b] = key.split(',').map(Number)
      return {
        color: `rgb(${r},${g},${b})`,
        hex: `#${[r, g, b].map(c => c.toString(16).padStart(2, '0')).join('')}`,
        count,
        percentage: (count / (width * height / 4)) * 100
      }
    })
  
  return sortedColors
}

// Funciones auxiliares
function calculateCenter(points) {
  const sum = points.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 })
  return {
    x: sum.x / points.length,
    y: sum.y / points.length
  }
}

function calculateRadius(points, center) {
  const distances = points.map(p => {
    const dx = p.x - center.x
    const dy = p.y - center.y
    return Math.sqrt(dx * dx + dy * dy)
  })
  return distances.reduce((a, b) => a + b, 0) / distances.length
}

function calculateAspectRatio(points) {
  const xs = points.map(p => p.x)
  const ys = points.map(p => p.y)
  const width = Math.max(...xs) - Math.min(...xs)
  const height = Math.max(...ys) - Math.min(...ys)
  return width / height || 1
}

function calculateCircularity(points, center, radius) {
  const distances = points.map(p => {
    const dx = p.x - center.x
    const dy = p.y - center.y
    return Math.sqrt(dx * dx + dy * dy)
  })
  
  const avgDistance = distances.reduce((a, b) => a + b, 0) / distances.length
  const variance = distances.reduce((sum, d) => sum + Math.pow(d - avgDistance, 2), 0) / distances.length
  const stdDev = Math.sqrt(variance)
  
  return 1 - (stdDev / avgDistance)
}

