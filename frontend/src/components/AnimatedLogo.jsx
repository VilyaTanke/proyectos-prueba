import React, { useState, useEffect, useRef, useCallback } from 'react'
import { generateDynamicAnimation } from '../utils/dynamicAnimations'
import './AnimatedLogo.css'

/**
 * Componente que muestra un logo con animaciones dinámicas
 * Basado en características de diseño detectadas
 */
function AnimatedLogo({ imageUrl, svgElement, animationType = 'glow', onAnimationReady }) {
  const [animation, setAnimation] = useState(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const containerRef = useRef(null)
  const imageRef = useRef(null)
  const animationRef = useRef(null)
  const effectLayersRef = useRef([])

  // Detectar SVG cuando se renderiza
  useEffect(() => {
    if (!imageUrl && containerRef.current) {
      const svg = containerRef.current.querySelector('svg')
      if (svg && !svgElement) {
        // El SVG se detectará automáticamente en el siguiente efecto
      }
    }
  }, [imageUrl, svgElement])

  // Generar animación dinámica cuando cambia la imagen o el tipo
  useEffect(() => {
    if (!imageUrl && !svgElement) {
      // Intentar detectar SVG del contenedor
      if (containerRef.current) {
        const svg = containerRef.current.querySelector('svg')
        if (svg) {
          // Usar el SVG encontrado
          const loadAnimation = async () => {
            try {
              setIsAnimating(false)
              const dynamicAnimation = await generateDynamicAnimation(null, svg, animationType)
              setAnimation(dynamicAnimation)
              
              if (onAnimationReady) {
                onAnimationReady(dynamicAnimation)
              }
            } catch (error) {
              console.error('Error cargando animación:', error)
            }
          }
          loadAnimation()
          return
        }
      }
      return
    }

    const loadAnimation = async () => {
      try {
        setIsAnimating(false)
        const dynamicAnimation = await generateDynamicAnimation(imageUrl, svgElement, animationType)
        setAnimation(dynamicAnimation)
        
        if (onAnimationReady) {
          onAnimationReady(dynamicAnimation)
        }
      } catch (error) {
        console.error('Error cargando animación:', error)
      }
    }

    loadAnimation()
  }, [imageUrl, svgElement, animationType, onAnimationReady])

  // Aplicar animación cuando está lista
  useEffect(() => {
    if (!animation || !imageRef.current) return

    const applyAnimation = () => {
      const element = imageRef.current
      if (!element) return

      // Cancelar animación anterior
      if (animationRef.current) {
        animationRef.current.cancel()
      }

      // Limpiar capas de efecto anteriores
      effectLayersRef.current.forEach(layer => {
        if (layer.parentNode) {
          layer.parentNode.removeChild(layer)
        }
      })
      effectLayersRef.current = []

      // Crear capas de efecto según el tipo de animación
      if (animation.type === 'glow' || animation.type === 'flow') {
        createGlowLayers(element, animation)
      } else if (animation.type === 'fade') {
        createFadeLayers(element, animation)
      } else if (animation.type === 'outline') {
        createOutlineLayers(element, animation)
      } else if (animation.type === 'pulse') {
        createPulseLayers(element, animation)
      }

      // Aplicar animación principal
      if (animation.keyframes && animation.keyframes.length > 0) {
        try {
          const webAnimation = element.animate(animation.keyframes, {
            duration: animation.duration || 2000,
            easing: animation.easing || 'ease-in-out',
            iterations: animation.iterations || Infinity,
            fill: 'both'
          })

          animationRef.current = webAnimation
          setIsAnimating(true)

          webAnimation.onfinish = () => {
            setIsAnimating(false)
          }

          webAnimation.onerror = (error) => {
            console.error('Error en animación:', error)
            setIsAnimating(false)
          }
        } catch (error) {
          console.error('Error aplicando animación:', error)
          setIsAnimating(false)
        }
      }
    }

    // Esperar a que la imagen esté cargada
    if (imageRef.current.complete) {
      applyAnimation()
    } else {
      imageRef.current.onload = applyAnimation
    }
  }, [animation])

  // Crear capas de resplandor
  const createGlowLayers = useCallback((element, animation) => {
    if (!containerRef.current) return

    const container = containerRef.current

    // Crear múltiples capas de resplandor para efecto más intenso
    for (let i = 0; i < 3; i++) {
      const layer = document.createElement('div')
      layer.className = 'glow-layer'
      layer.style.position = 'absolute'
      layer.style.top = '0'
      layer.style.left = '0'
      layer.style.width = '100%'
      layer.style.height = '100%'
      layer.style.pointerEvents = 'none'
      layer.style.zIndex = '-1'
      layer.style.opacity = (i + 1) / 4
      layer.style.filter = `blur(${10 + i * 5}px)`
      layer.style.background = `radial-gradient(circle, ${animation.color} 0%, transparent 70%)`
      layer.style.mixBlendMode = 'screen'

      container.appendChild(layer)
      effectLayersRef.current.push(layer)

      // Animar la capa
      if (animation.points && animation.points.length > 0) {
        animateGlowLayer(layer, animation, i)
      }
    }
  }, [])

  // Animar capa de resplandor
  const animateGlowLayer = useCallback((layer, animation, index) => {
    if (!animation.points || animation.points.length === 0) return

    const points = animation.points
    const keyframes = []

    for (let i = 0; i <= 20; i++) {
      const progress = i / 20
      const pointIndex = Math.floor(progress * points.length) % points.length
      const point = points[pointIndex]
      const nextPoint = points[(pointIndex + 1) % points.length]

      const t = (progress * points.length) % 1
      const x = point.x + (nextPoint.x - point.x) * t
      const y = point.y + (nextPoint.y - point.y) * t

      keyframes.push({
        offset: progress,
        transform: `translate(${x - 200}px, ${y - 200}px)`,
        opacity: (point.intensity || 1) * (0.3 + index * 0.2)
      })
    }

    layer.animate(keyframes, {
      duration: animation.duration || 3000,
      easing: animation.easing || 'ease-in-out',
      iterations: Infinity
    })
  }, [])

  // Crear capas de desvanecimiento
  const createFadeLayers = useCallback((element, animation) => {
    if (!containerRef.current || !animation.sequence) return

    const container = containerRef.current

    animation.sequence.forEach((item, index) => {
      const layer = document.createElement('div')
      layer.className = 'fade-layer'
      layer.style.position = 'absolute'
      layer.style.top = `${item.center.y - 50}px`
      layer.style.left = `${item.center.x - 50}px`
      layer.style.width = '100px'
      layer.style.height = '100px'
      layer.style.borderRadius = '50%'
      layer.style.pointerEvents = 'none'
      layer.style.zIndex = '-1'
      layer.style.background = `radial-gradient(circle, rgba(0, 212, 255, 0.5) 0%, transparent 70%)`
      layer.style.filter = 'blur(20px)'

      container.appendChild(layer)
      effectLayersRef.current.push(layer)

      // Animar la capa
      layer.animate([
        { opacity: 0, transform: 'scale(0.5)' },
        { opacity: 1, transform: 'scale(1.5)' },
        { opacity: 0, transform: 'scale(2)' }
      ], {
        duration: item.duration || 1000,
        delay: item.delay || 0,
        easing: 'ease-in-out',
        iterations: Infinity
      })
    })
  }, [])

  // Crear capas de delineado avanzadas
  const createOutlineLayers = useCallback((element, animation) => {
    if (!containerRef.current || !animation.paths) return

    const container = containerRef.current
    const outlineColor = animation.color || '#00d4ff'

    // Obtener dimensiones del contenedor
    const containerRect = container.getBoundingClientRect()
    const containerWidth = containerRect.width || 500
    const containerHeight = containerRect.height || 500
    
    // Crear capa SVG para delineado preciso
    const svgLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svgLayer.setAttribute('class', 'outline-svg-layer')
    svgLayer.setAttribute('viewBox', `0 0 ${containerWidth} ${containerHeight}`)
    svgLayer.setAttribute('preserveAspectRatio', 'xMidYMid meet')
    svgLayer.style.position = 'absolute'
    svgLayer.style.top = '0'
    svgLayer.style.left = '0'
    svgLayer.style.width = '100%'
    svgLayer.style.height = '100%'
    svgLayer.style.pointerEvents = 'none'
    svgLayer.style.zIndex = '1'
    svgLayer.style.overflow = 'visible'

    // Obtener offset del análisis si existe
    const offsetX = animation.offset?.x || 0
    const offsetY = animation.offset?.y || 0
    
    // Crear paths para cada contorno
    animation.paths.forEach((pathData, index) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      // Ajustar el path con el offset
      const adjustedPath = adjustPathForOffset(pathData.path, offsetX, offsetY)
      path.setAttribute('d', adjustedPath)
      path.setAttribute('fill', 'none')
      path.setAttribute('stroke', outlineColor)
      path.setAttribute('stroke-width', '3')
      path.setAttribute('stroke-linecap', 'round')
      path.setAttribute('stroke-linejoin', 'round')
      path.setAttribute('opacity', '0.9')
      
      // Calcular longitud del path para animación stroke-dasharray
      const pathLength = pathData.length || 1000
      path.style.strokeDasharray = `${pathLength}`
      path.style.strokeDashoffset = `${pathLength}`
      
      // Agregar filtros de resplandor
      const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
      const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter')
      filter.setAttribute('id', `glow-${index}`)
      
      const feGaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur')
      feGaussianBlur.setAttribute('stdDeviation', '4')
      feGaussianBlur.setAttribute('result', 'coloredBlur')
      
      const feMerge = document.createElementNS('http://www.w3.org/2000/svg', 'feMerge')
      const feMergeNode1 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode')
      feMergeNode1.setAttribute('in', 'coloredBlur')
      const feMergeNode2 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode')
      feMergeNode2.setAttribute('in', 'SourceGraphic')
      
      feMerge.appendChild(feMergeNode1)
      feMerge.appendChild(feMergeNode2)
      filter.appendChild(feGaussianBlur)
      filter.appendChild(feMerge)
      defs.appendChild(filter)
      
      if (!svgLayer.querySelector('defs')) {
        svgLayer.appendChild(defs)
      } else {
        svgLayer.querySelector('defs').appendChild(filter)
      }
      
      path.setAttribute('filter', `url(#glow-${index})`)
      svgLayer.appendChild(path)
      
      // Animar el stroke-dashoffset para efecto de trazado
      const delay = index * 200
      path.animate([
        { strokeDashoffset: pathLength, opacity: 0 },
        { strokeDashoffset: pathLength * 0.5, opacity: 0.5 },
        { strokeDashoffset: 0, opacity: 1 }
      ], {
        duration: animation.duration || 3000,
        delay: delay,
        easing: 'ease-in-out',
        fill: 'forwards'
      }).onfinish = () => {
        // Después de dibujar, animar el resplandor
        const strokeWidthAnimation = [
          { strokeWidth: '3' },
          { strokeWidth: '4' },
          { strokeWidth: '3' }
        ]
        
        path.animate(strokeWidthAnimation, {
          duration: 2000,
          easing: 'ease-in-out',
          iterations: Infinity
        })
      }
    })

    container.appendChild(svgLayer)
    effectLayersRef.current.push(svgLayer)

    // Crear capas adicionales de resplandor con CSS
    for (let i = 0; i < 2; i++) {
      const glowLayer = document.createElement('div')
      glowLayer.className = 'outline-glow-layer'
      glowLayer.style.position = 'absolute'
      glowLayer.style.top = '0'
      glowLayer.style.left = '0'
      glowLayer.style.width = '100%'
      glowLayer.style.height = '100%'
      glowLayer.style.pointerEvents = 'none'
      glowLayer.style.zIndex = '0'
      glowLayer.style.opacity = (i + 1) / 3
      glowLayer.style.filter = `blur(${10 + i * 5}px)`
      glowLayer.style.background = `radial-gradient(ellipse, ${outlineColor} 0%, transparent 70%)`
      glowLayer.style.mixBlendMode = 'screen'

      container.appendChild(glowLayer)
      effectLayersRef.current.push(glowLayer)

      // Animar el resplandor
      if (animation.keyframes && animation.keyframes.length > 0) {
        const glowKeyframes = animation.keyframes.map(kf => ({
          transform: kf.transform || 'translate(0, 0)',
          opacity: (i + 1) / 3 * (0.5 + Math.sin(parseFloat(kf['--outline-progress'] || 0) * Math.PI * 2) * 0.5)
        }))

        glowLayer.animate(glowKeyframes, {
          duration: animation.duration || 3000,
          easing: animation.easing || 'ease-in-out',
          iterations: Infinity
        })
      }
    }
  }, [])

  // Crear capas de pulso
  const createPulseLayers = useCallback((element, animation) => {
    if (!containerRef.current || !animation.points) return

    const container = containerRef.current

    animation.points.forEach((point, index) => {
      const layer = document.createElement('div')
      layer.className = 'pulse-layer'
      layer.style.position = 'absolute'
      layer.style.top = `${point.center.y - point.radius}px`
      layer.style.left = `${point.center.x - point.radius}px`
      layer.style.width = `${point.radius * 2}px`
      layer.style.height = `${point.radius * 2}px`
      layer.style.borderRadius = '50%'
      layer.style.pointerEvents = 'none'
      layer.style.zIndex = '-1'
      layer.style.background = `radial-gradient(circle, ${animation.color} 0%, transparent 70%)`
      layer.style.filter = 'blur(10px)'

      container.appendChild(layer)
      effectLayersRef.current.push(layer)

      // Animar el pulso
      layer.animate([
        { transform: 'scale(0.8)', opacity: 0.8 },
        { transform: 'scale(1.5)', opacity: 0.4 },
        { transform: 'scale(0.8)', opacity: 0.8 }
      ], {
        duration: animation.duration || 2000,
        delay: index * 200,
        easing: 'ease-in-out',
        iterations: Infinity
      })
    })
  }, [])

  // Función auxiliar para ajustar path con offset
  const adjustPathForOffset = useCallback((pathString, offsetX, offsetY) => {
    if (!offsetX && !offsetY) return pathString
    
    // Ajustar coordenadas en el path SVG
    return pathString.replace(/([MLC])\s*([-\d.]+)\s+([-\d.]+)/g, (match, command, x, y) => {
      const adjustedX = parseFloat(x) + offsetX
      const adjustedY = parseFloat(y) + offsetY
      return `${command} ${adjustedX} ${adjustedY}`
    })
  }, [])

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        animationRef.current.cancel()
      }
      effectLayersRef.current.forEach(layer => {
        if (layer.parentNode) {
          layer.parentNode.removeChild(layer)
        }
      })
      effectLayersRef.current = []
    }
  }, [])

  return (
    <div className="animated-logo-container" ref={containerRef}>
      {imageUrl ? (
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Animated Logo"
          className="animated-logo-image"
        />
      ) : svgElement ? (
        <div
          ref={imageRef}
          className="animated-logo-svg"
          dangerouslySetInnerHTML={{ __html: new XMLSerializer().serializeToString(svgElement) }}
        />
      ) : !imageUrl ? (
        <div className="animated-logo-placeholder" ref={imageRef}>
          <svg width="400" height="400" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" style={{ maxWidth: '100%', maxHeight: '100%' }}>
            <text x="200" y="200" textAnchor="middle" dominantBaseline="middle" 
                  fill="#00d4ff" fontSize="60" fontFamily="Arial, sans-serif">
              Logo Animation Studio
            </text>
          </svg>
        </div>
      ) : (
        <div className="animated-logo-placeholder">
          Carga una imagen para ver las animaciones dinámicas
        </div>
      )}
    </div>
  )
}

export default AnimatedLogo

