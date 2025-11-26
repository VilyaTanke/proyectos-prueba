/**
 * Sistema de animaciones dinámicas basadas en características de diseño
 * Genera animaciones que se mueven sobre el objeto con efectos de resplandor, desvanecimiento y delineado
 */

import { analyzeDesign } from './designAnalysis'

/**
 * Genera una animación dinámica basada en el análisis del diseño
 */
export const generateDynamicAnimation = async (imageUrl, svgElement, animationType = 'glow') => {
  try {
    // Analizar diseño
    const analysis = await analyzeDesign(imageUrl, svgElement)
    
    // Generar animación basada en el tipo
    switch (animationType) {
      case 'glow':
        return generateGlowAnimation(analysis)
      case 'fade':
        return generateFadeAnimation(analysis)
      case 'outline':
        return generateOutlineAnimation(analysis)
      case 'flow':
        return generateFlowAnimation(analysis)
      case 'pulse':
        return generatePulseAnimation(analysis)
      default:
        return generateGlowAnimation(analysis)
    }
  } catch (error) {
    console.error('Error generando animación dinámica:', error)
    return getDefaultAnimation(animationType)
  }
}

/**
 * Genera animación de resplandor que se mueve sobre el objeto
 */
function generateGlowAnimation(analysis) {
  const { contours, shapes, center, dominantColors } = analysis
  
  // Usar el color dominante para el resplandor
  const glowColor = dominantColors[0]?.hex || '#00d4ff'
  
  // Crear puntos de animación basados en contornos y formas
  const animationPoints = []
  
  // Agregar puntos de contornos
  contours.forEach(contour => {
    if (contour.length > 0) {
      const step = Math.max(1, Math.floor(contour.length / 20))
      for (let i = 0; i < contour.length; i += step) {
        animationPoints.push({
          x: contour[i].x,
          y: contour[i].y,
          intensity: 0.8 + Math.random() * 0.2
        })
      }
    }
  })
  
  // Agregar centros de formas
  shapes.forEach(shape => {
    animationPoints.push({
      x: shape.center.x,
      y: shape.center.y,
      intensity: 1.0,
      radius: shape.radius || 50
    })
  })
  
  // Si no hay puntos, usar el centro
  if (animationPoints.length === 0) {
    animationPoints.push({
      x: center.x,
      y: center.y,
      intensity: 1.0
    })
  }
  
  return {
    type: 'glow',
    color: glowColor,
    points: animationPoints,
    duration: 3000,
    easing: 'ease-in-out',
    iterations: Infinity,
    keyframes: generateGlowKeyframes(animationPoints, glowColor, analysis)
  }
}

/**
 * Genera keyframes para animación de resplandor
 */
function generateGlowKeyframes(points, color, analysis) {
  const keyframes = []
  const steps = 20
  
  for (let i = 0; i <= steps; i++) {
    const progress = i / steps
    const pointIndex = Math.floor(progress * points.length) % points.length
    const point = points[pointIndex]
    const nextPoint = points[(pointIndex + 1) % points.length]
    
    // Interpolar entre puntos
    const t = (progress * points.length) % 1
    const x = point.x + (nextPoint.x - point.x) * t
    const y = point.y + (nextPoint.y - point.y) * t
    
    // Calcular intensidad del resplandor
    const intensity = point.intensity * (1 - Math.abs(progress - 0.5) * 2)
    
    // Crear filtro de resplandor (drop-shadow solo acepta 3 parámetros: x, y, blur)
    const blur = 20 + intensity * 30
    
    keyframes.push({
      offset: progress,
      filter: `drop-shadow(${x - analysis.center.x}px ${y - analysis.center.y}px ${blur}px ${color}) drop-shadow(0 0 ${blur * 0.5}px ${color})`,
      transform: `translate(${(x - analysis.center.x) * 0.1}px, ${(y - analysis.center.y) * 0.1}px)`
    })
  }
  
  return keyframes
}

/**
 * Genera animación de desvanecimiento
 */
function generateFadeAnimation(analysis) {
  const { colorRegions, shapes, center } = analysis
  
  // Crear secuencia de desvanecimiento basada en regiones de color
  const fadeSequence = []
  
  colorRegions.forEach((region, index) => {
    fadeSequence.push({
      region: index,
      center: region.center,
      delay: index * 200,
      duration: 1000
    })
  })
  
  // Si no hay regiones, usar formas
  if (fadeSequence.length === 0) {
    shapes.forEach((shape, index) => {
      fadeSequence.push({
        region: index,
        center: shape.center,
        delay: index * 200,
        duration: 1000
      })
    })
  }
  
  return {
    type: 'fade',
    sequence: fadeSequence,
    duration: fadeSequence.length * 200 + 1000,
    easing: 'ease-in-out',
    iterations: Infinity,
    keyframes: generateFadeKeyframes(fadeSequence, analysis)
  }
}

/**
 * Genera keyframes para animación de desvanecimiento
 */
function generateFadeKeyframes(sequence, analysis) {
  const keyframes = []
  const totalDuration = sequence.length * 200 + 1000
  const steps = 30
  
  for (let i = 0; i <= steps; i++) {
    const progress = i / steps
    const time = progress * totalDuration
    
    // Calcular opacidad basada en la secuencia
    let opacity = 1
    let transform = 'translate(0, 0)'
    
    sequence.forEach((item, index) => {
      const startTime = item.delay
      const endTime = startTime + item.duration
      
      if (time >= startTime && time <= endTime) {
        const localProgress = (time - startTime) / item.duration
        const fade = Math.sin(localProgress * Math.PI)
        opacity = Math.min(opacity, 0.3 + fade * 0.7)
        
        // Movimiento sutil
        const offsetX = (item.center.x - analysis.center.x) * 0.05 * (1 - fade)
        const offsetY = (item.center.y - analysis.center.y) * 0.05 * (1 - fade)
        transform = `translate(${offsetX}px, ${offsetY}px)`
      }
    })
    
    keyframes.push({
      offset: progress,
      opacity,
      transform
    })
  }
  
  return keyframes
}

/**
 * Genera animación de delineado avanzada
 */
function generateOutlineAnimation(analysis) {
  const { contours, shapes, center, boundingBox, dominantColors } = analysis
  
  // Usar el color dominante para el delineado
  const outlineColor = dominantColors[0]?.hex || '#00d4ff'
  
  // Crear puntos de delineado basados en contornos
  const outlinePoints = []
  const outlinePaths = []
  
  contours.forEach(contour => {
    if (contour.length > 0) {
      // Crear path suave desde el contorno
      const path = createSmoothPath(contour)
      outlinePaths.push({
        path,
        points: contour,
        length: calculatePathLength(contour)
      })
      
      // Agregar puntos para animación
      const step = Math.max(1, Math.floor(contour.length / 50))
      for (let i = 0; i < contour.length; i += step) {
        outlinePoints.push(contour[i])
      }
    }
  })
  
  // Si no hay contornos, crear un delineado alrededor del bounding box
  if (outlinePoints.length === 0) {
    const { x, y, width, height } = boundingBox
    const padding = 10
    const boxPoints = [
      { x: x - padding, y: y - padding },
      { x: x + width + padding, y: y - padding },
      { x: x + width + padding, y: y + height + padding },
      { x: x - padding, y: y + height + padding }
    ]
    outlinePoints.push(...boxPoints)
    outlinePaths.push({
      path: createSmoothPath(boxPoints),
      points: boxPoints,
      length: calculatePathLength(boxPoints)
    })
  }
  
  return {
    type: 'outline',
    color: outlineColor,
    points: outlinePoints,
    paths: outlinePaths,
    duration: 3000,
    easing: 'ease-in-out',
    iterations: Infinity,
    keyframes: generateAdvancedOutlineKeyframes(outlinePaths, outlineColor, analysis),
    offset: analysis.offset || { x: 0, y: 0 }
  }
}

/**
 * Genera keyframes avanzados para animación de delineado
 */
function generateAdvancedOutlineKeyframes(paths, color, analysis) {
  const keyframes = []
  const steps = 60
  
  // Usar el offset del bounding box si existe
  const offsetX = analysis.offset?.x || 0
  const offsetY = analysis.offset?.y || 0
  
  // Calcular longitud total de todos los paths
  const totalLength = paths.reduce((sum, p) => sum + p.length, 0)
  
  for (let i = 0; i <= steps; i++) {
    const progress = i / steps
    const easedProgress = easeInOutCubic(progress)
    
    // Calcular posición en el path basada en el progreso
    let currentLength = easedProgress * totalLength
    let currentPath = null
    let pathProgress = 0
    
    for (const path of paths) {
      if (currentLength <= path.length) {
        currentPath = path
        pathProgress = currentLength / path.length
        break
      }
      currentLength -= path.length
    }
    
    if (!currentPath) {
      currentPath = paths[paths.length - 1]
      pathProgress = 1
    }
    
    // Calcular punto actual en el path (ajustado por offset)
    const pointIndex = Math.floor(pathProgress * currentPath.points.length)
    const point = currentPath.points[Math.min(pointIndex, currentPath.points.length - 1)]
    const adjustedX = point.x + offsetX
    const adjustedY = point.y + offsetY
    
    // Crear efectos de delineado progresivo
    const strokeWidth = 2 + Math.sin(progress * Math.PI * 4) * 1
    const glowIntensity = 0.5 + Math.sin(progress * Math.PI * 2) * 0.5
    const glowBlur = 5 + glowIntensity * 10
    
    // Crear múltiples capas de resplandor (drop-shadow solo acepta 3 parámetros: x, y, blur)
    const glowLayers = []
    for (let layer = 0; layer < 3; layer++) {
      const layerIntensity = glowIntensity * (1 - layer * 0.3)
      const layerBlur = glowBlur + layer * 5
      const alpha = Math.floor(layerIntensity * 255).toString(16).padStart(2, '0')
      // Convertir color a rgba si es necesario
      const colorWithAlpha = color.length === 7 ? `${color}${alpha}` : color
      glowLayers.push(`drop-shadow(0 0 ${layerBlur}px ${colorWithAlpha})`)
    }
    
    keyframes.push({
      offset: progress,
      filter: glowLayers.join(' '),
      transform: `translate(${(adjustedX - analysis.center.x) * 0.02}px, ${(adjustedY - analysis.center.y) * 0.02}px)`,
      '--outline-progress': progress,
      '--outline-color': color,
      '--outline-width': `${strokeWidth}px`
    })
  }
  
  return keyframes
}

/**
 * Crea un path suave desde puntos
 */
function createSmoothPath(points) {
  if (points.length < 2) return ''
  
  let path = `M ${points[0].x} ${points[0].y}`
  
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]
    const curr = points[i]
    const next = points[i + 1] || curr
    
    // Usar curvas de Bézier para suavizar
    const cp1x = prev.x + (curr.x - prev.x) * 0.5
    const cp1y = prev.y + (curr.y - prev.y) * 0.5
    const cp2x = curr.x - (next.x - curr.x) * 0.5
    const cp2y = curr.y - (next.y - curr.y) * 0.5
    
    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`
  }
  
  if (points.length > 2) {
    path += ' Z' // Cerrar el path
  }
  
  return path
}

/**
 * Calcula la longitud de un path
 */
function calculatePathLength(points) {
  let length = 0
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x
    const dy = points[i].y - points[i - 1].y
    length += Math.sqrt(dx * dx + dy * dy)
  }
  return length
}

/**
 * Función de easing cúbica
 */
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/**
 * Genera animación de flujo
 */
function generateFlowAnimation(analysis) {
  const { contours, shapes, center, dominantColors } = analysis
  
  const flowColor = dominantColors[0]?.hex || '#00d4ff'
  
  // Crear trayectoria de flujo basada en contornos
  const flowPath = []
  
  contours.forEach(contour => {
    if (contour.length > 0) {
      flowPath.push(...contour)
    }
  })
  
  // Si no hay contornos, crear un flujo circular
  if (flowPath.length === 0) {
    const radius = Math.min(analysis.width, analysis.height) * 0.3
    for (let angle = 0; angle < Math.PI * 2; angle += 0.1) {
      flowPath.push({
        x: center.x + Math.cos(angle) * radius,
        y: center.y + Math.sin(angle) * radius
      })
    }
  }
  
  return {
    type: 'flow',
    color: flowColor,
    path: flowPath,
    duration: 4000,
    easing: 'ease-in-out',
    iterations: Infinity,
    keyframes: generateFlowKeyframes(flowPath, flowColor, analysis)
  }
}

/**
 * Genera keyframes para animación de flujo
 */
function generateFlowKeyframes(path, color, analysis) {
  const keyframes = []
  const steps = 30
  
  for (let i = 0; i <= steps; i++) {
    const progress = i / steps
    const pathIndex = Math.floor(progress * path.length)
    const point = path[pathIndex]
    
    // Crear efecto de flujo que se mueve a lo largo del path
    const offsetX = (point.x - analysis.center.x) * 0.1
    const offsetY = (point.y - analysis.center.y) * 0.1
    
    keyframes.push({
      offset: progress,
      transform: `translate(${offsetX}px, ${offsetY}px)`,
      filter: `drop-shadow(${offsetX}px ${offsetY}px 20px ${color}) drop-shadow(0 0 10px ${color})`
    })
  }
  
  return keyframes
}

/**
 * Genera animación de pulso
 */
function generatePulseAnimation(analysis) {
  const { shapes, center, dominantColors } = analysis
  
  const pulseColor = dominantColors[0]?.hex || '#00d4ff'
  
  // Crear puntos de pulso basados en formas
  const pulsePoints = shapes.map(shape => ({
    center: shape.center,
    radius: shape.radius || 50,
    intensity: 1.0
  }))
  
  // Si no hay formas, usar el centro
  if (pulsePoints.length === 0) {
    pulsePoints.push({
      center,
      radius: Math.min(analysis.width, analysis.height) * 0.2,
      intensity: 1.0
    })
  }
  
  return {
    type: 'pulse',
    color: pulseColor,
    points: pulsePoints,
    duration: 2000,
    easing: 'ease-in-out',
    iterations: Infinity,
    keyframes: generatePulseKeyframes(pulsePoints, pulseColor, analysis)
  }
}

/**
 * Genera keyframes para animación de pulso
 */
function generatePulseKeyframes(points, color, analysis) {
  const keyframes = []
  const steps = 20
  
  for (let i = 0; i <= steps; i++) {
    const progress = i / steps
    const pulse = Math.sin(progress * Math.PI * 2)
    
    // Calcular escala y resplandor basados en el pulso (drop-shadow solo acepta 3 parámetros: x, y, blur)
    const scale = 1 + pulse * 0.1
    const blur = 10 + Math.abs(pulse) * 20
    
    keyframes.push({
      offset: progress,
      transform: `scale(${scale})`,
      filter: `drop-shadow(0 0 ${blur}px ${color}) drop-shadow(0 0 ${blur * 0.5}px ${color})`
    })
  }
  
  return keyframes
}

/**
 * Animación por defecto si falla el análisis
 */
function getDefaultAnimation(type) {
  const defaultKeyframes = {
    glow: [
      { filter: 'drop-shadow(0 0 10px #00d4ff)', offset: 0 },
      { filter: 'drop-shadow(0 0 30px #00d4ff)', offset: 0.5 },
      { filter: 'drop-shadow(0 0 10px #00d4ff)', offset: 1 }
    ],
    fade: [
      { opacity: 1, offset: 0 },
      { opacity: 0.3, offset: 0.5 },
      { opacity: 1, offset: 1 }
    ],
    outline: [
      { filter: 'drop-shadow(0 0 3px #00d4ff)', offset: 0 },
      { filter: 'drop-shadow(0 0 6px #00d4ff)', offset: 0.5 },
      { filter: 'drop-shadow(0 0 3px #00d4ff)', offset: 1 }
    ]
  }
  
  return {
    type,
    keyframes: defaultKeyframes[type] || defaultKeyframes.glow,
    duration: 2000,
    easing: 'ease-in-out',
    iterations: Infinity
  }
}

