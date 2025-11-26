import React, { useState, useEffect, useRef, useCallback } from 'react'
import { animationManager } from '../utils/animationManager'
import { getAnimation, allAnimations } from '../utils/animationLibrary'
import { generateDynamicAnimation } from '../utils/dynamicAnimations'
import './AnimatedLogoWithClassic.css'

/**
 * Componente que aplica animaciones clásicas de la galería
 */
function AnimatedLogoWithClassic({ imageUrl, svgElement, animationId }) {
  const [isAnimating, setIsAnimating] = useState(false)
  const [outlineAnimation, setOutlineAnimation] = useState(null)
  const containerRef = useRef(null)
  const imageRef = useRef(null)
  const animationRef = useRef(null)
  const outlineLayersRef = useRef([])

  const applyAnimation = useCallback(async (animId) => {
    if (!imageRef.current) {
      console.warn('imageRef.current no está disponible')
      return
    }

    try {
      const element = imageRef.current
      
      // Obtener configuración de animación
      const animationConfig = getAnimation(animId)
      
      if (!animationConfig) {
        console.warn(`Animación ${animId} no encontrada`)
        return
      }

      // Si es animación de outline, usar el sistema especial
      if (animId === 'outline') {
        // El outline se maneja en otro useEffect
        return
      }

      // Cancelar animaciones anteriores
      animationManager.cancelAll(element)

      // Resetear estilos
      element.style.transform = ''
      element.style.opacity = ''
      element.style.filter = ''
      element.style.clipPath = ''

      element.setAttribute('data-animation', animId)
      element.classList.add('animating')

      setIsAnimating(true)

      // Aplicar animación usando el AnimationManager
      const animation = await animationManager.applyAnimation(element, {
        keyframes: animationConfig.keyframes,
        duration: animationConfig.duration,
        easing: animationConfig.easing,
        iterations: animationConfig.iterations || 1,
        fill: 'both',
        onFinish: () => {
          setIsAnimating(false)
          element.classList.remove('animating')
        }
      })

      animationRef.current = animation

    } catch (error) {
      console.error('Error aplicando animación:', error)
      setIsAnimating(false)
    }
  }, [])

  // Reproducir animación de delineado estilo LoadingLogo
  const playOutlineAnimation = useCallback((svgElement) => {
    const strokeElements = svgElement.querySelectorAll('.logo-stroke')
    const fillGroup = svgElement.querySelector('.logo-fill-group')
    const shimmerElements = svgElement.querySelectorAll('.logo-shimmer')

    // Ocultar el logo original al inicio
    if (imageRef.current) {
      imageRef.current.style.opacity = '0'
    }

    // Paso 1: Delineado progresivo - dibujar cada línea progresivamente
    strokeElements.forEach((element, index) => {
      if (element) {
        // Calcular longitud del path
        const length = element.getTotalLength()
        
        // Inicializar: stroke completamente oculto
        element.style.strokeDasharray = `${length}`
        element.style.strokeDashoffset = `${length}`
        element.style.opacity = '1' // Visible para el stroke
        
        // Animar el dibujado progresivo
        setTimeout(() => {
          // Usar Web Animations API para mejor control
          const animation = element.animate([
            { 
              strokeDashoffset: length,
              opacity: 0
            },
            { 
              strokeDashoffset: 0,
              opacity: 1
            }
          ], {
            duration: 2000,
            delay: index * 50,
            easing: 'ease-out',
            fill: 'forwards'
          })

          // Cuando termine la animación, mantener visible
          animation.onfinish = () => {
            element.style.strokeDashoffset = '0'
            element.style.opacity = '1'
          }
        }, 0)
      }
    })

    // Paso 2: Brillos que recorren el contorno (shimmer)
    setTimeout(() => {
      shimmerElements.forEach((element, index) => {
        if (element) {
          setTimeout(() => {
            element.style.animation = 'shimmer 2s ease-in-out forwards'
            element.style.opacity = '1'
          }, index * 30)
        }
      })
    }, 2500)

    // Paso 3: Mostrar logo completo con colores originales
    setTimeout(() => {
      // Ocultar strokes gradualmente
      strokeElements.forEach((element, index) => {
        if (element) {
          setTimeout(() => {
            element.animate([
              { opacity: 1 },
              { opacity: 0 }
            ], {
              duration: 800,
              easing: 'ease-out',
              fill: 'forwards'
            })
          }, index * 20)
        }
      })

      // Mostrar logo con colores originales
      if (fillGroup) {
        fillGroup.animate([
          { opacity: 0 },
          { opacity: 1 }
        ], {
          duration: 1500,
          easing: 'ease-in-out',
          fill: 'forwards'
        })
        
        const fillElements = svgElement.querySelectorAll('.logo-fill')
        fillElements.forEach((element, index) => {
          if (element) {
            setTimeout(() => {
              element.animate([
                { opacity: 0 },
                { opacity: 1 }
              ], {
                duration: 800,
                easing: 'ease-in-out',
                fill: 'forwards'
              })
            }, index * 20)
          }
        })
      }

      // Mostrar el logo original también
      if (imageRef.current) {
        imageRef.current.animate([
          { opacity: 0 },
          { opacity: 1 }
        ], {
          duration: 1500,
          easing: 'ease-in-out',
          fill: 'forwards'
        })
      }
    }, 5000)
  }, [])

  // Reproducir animación de delineado desde paths
  const playPathOutlineAnimation = useCallback((svgElement) => {
    const strokeElements = svgElement.querySelectorAll('.logo-stroke')

    strokeElements.forEach((element, index) => {
      if (element) {
        const length = parseFloat(element.style.strokeDasharray) || 1000
        
        setTimeout(() => {
          element.style.transition = 'stroke-dashoffset 2s ease-out, opacity 0.5s ease-out'
          element.style.strokeDashoffset = '0'
          element.style.opacity = '1'
        }, index * 50)
      }
    })
  }, [])

  // Crear efecto de delineado desde SVG
  const createSVGOutlineEffect = useCallback((svgElement, container) => {
    try {
      // Clonar el SVG para no modificar el original
      const clonedSvg = svgElement.cloneNode(true)
      
      // Obtener viewBox o dimensiones
      const viewBox = clonedSvg.getAttribute('viewBox')
      let width = parseInt(clonedSvg.getAttribute('width')) || 500
      let height = parseInt(clonedSvg.getAttribute('height')) || 500
      
      if (viewBox) {
        const parts = viewBox.split(' ')
        width = parseInt(parts[2]) || width
        height = parseInt(parts[3]) || height
      }

      // Crear nuevo SVG con estructura para animación
      const newSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      newSvg.setAttribute('class', 'logo-outline-svg')
      newSvg.setAttribute('viewBox', viewBox || `0 0 ${width} ${height}`)
      newSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
      newSvg.style.position = 'absolute'
      newSvg.style.top = '0'
      newSvg.style.left = '0'
      newSvg.style.width = '100%'
      newSvg.style.height = '100%'
      newSvg.style.pointerEvents = 'none'
      newSvg.style.zIndex = '1'
      newSvg.style.overflow = 'visible'

      // Agregar defs con efectos
      const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
      defs.innerHTML = `
        <linearGradient id="shimmerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="50%" stop-color="#ffffff" stop-opacity="1"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
        <mask id="shimmerMask">
          <rect width="100%" height="100%" fill="url(#shimmerGradient)"/>
        </mask>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      `
      newSvg.appendChild(defs)

      // Obtener todos los paths del SVG
      const allPaths = clonedSvg.querySelectorAll('path')
      
      if (allPaths.length === 0) {
        console.warn('No se encontraron paths en el SVG')
        return
      }

      // Crear grupos
      const strokeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      strokeGroup.setAttribute('class', 'logo-stroke-group')

      const fillGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      fillGroup.setAttribute('class', 'logo-fill-group')
      fillGroup.style.opacity = '0'

      const shimmerGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      shimmerGroup.setAttribute('class', 'logo-shimmer-group')
      shimmerGroup.setAttribute('mask', 'url(#shimmerMask)')

      // Función para calcular longitud del path
      const getPathLength = (element) => {
        if (element.tagName === 'path') {
          return element.getTotalLength()
        }
        return 1000
      }

      // Procesar cada path
      allPaths.forEach((path, index) => {
        const originalFill = path.getAttribute('fill') || '#ffffff'
        
        // Filtrar elementos blancos (fondos blancos)
        const whiteColors = ['#FEFEFE', '#FEFDFC', '#FEFEFD', '#ffffff', '#FFFFFF', '#fff', '#FFF', 'white']
        if (whiteColors.includes(originalFill)) {
          return // Saltar elementos blancos (fondos)
        }
        
        // Crear versión stroke para animación
        const strokePath = path.cloneNode(true)
        strokePath.setAttribute('class', 'logo-stroke')
        strokePath.setAttribute('fill', 'none')
        
        // Determinar color del stroke basado en el fill original
        let strokeColor = '#ffffff'
        if (originalFill && originalFill !== 'none' && originalFill !== 'transparent') {
          if (originalFill === '#000000' || originalFill === 'black') {
            strokeColor = '#ffffff'
          } else if (originalFill.startsWith('#')) {
            strokeColor = originalFill
          }
        }
        
        strokePath.setAttribute('stroke', strokeColor)
        strokePath.setAttribute('stroke-width', '2.5')
        strokePath.setAttribute('stroke-linecap', 'round')
        strokePath.setAttribute('stroke-linejoin', 'round')
        strokePath.style.opacity = '0'
        
        // Inicializar stroke-dasharray
        const pathLength = getPathLength(strokePath)
        strokePath.style.strokeDasharray = pathLength
        strokePath.style.strokeDashoffset = pathLength
        
        strokeGroup.appendChild(strokePath)
        
        // Crear versión fill con colores originales
        const fillPath = path.cloneNode(true)
        fillPath.setAttribute('class', 'logo-fill')
        if (originalFill && originalFill !== 'none') {
          fillPath.setAttribute('fill', originalFill)
        }
        fillPath.style.opacity = '0'
        fillGroup.appendChild(fillPath)
        
        // Crear versión shimmer
        const shimmerPath = path.cloneNode(true)
        shimmerPath.setAttribute('class', 'logo-shimmer')
        shimmerPath.setAttribute('fill', 'none')
        shimmerPath.setAttribute('stroke', '#ffffff')
        shimmerPath.setAttribute('stroke-width', '4')
        shimmerPath.style.opacity = '0'
        shimmerPath.style.filter = 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.8)) url(#glow)'
        shimmerGroup.appendChild(shimmerPath)
      })

      // Agregar grupos al SVG
      newSvg.appendChild(strokeGroup)
      newSvg.appendChild(shimmerGroup)
      newSvg.appendChild(fillGroup)

      // Ocultar el logo original (imagen o SVG) cuando se aplica outline
      if (imageRef.current) {
        imageRef.current.style.opacity = '0'
        imageRef.current.style.pointerEvents = 'none'
      }

      container.appendChild(newSvg)
      outlineLayersRef.current.push(newSvg)

      // Iniciar animación después de un pequeño delay para asegurar que todo esté renderizado
      setTimeout(() => {
        playOutlineAnimation(newSvg)
      }, 200)

    } catch (error) {
      console.error('Error creando efecto de delineado desde SVG:', error)
    }
  }, [playOutlineAnimation])

  // Crear efecto de delineado desde paths del análisis
  const createPathOutlineEffect = useCallback((animation, container) => {
    const outlineColor = animation.color || '#00d4ff'
    const offsetX = animation.offset?.x || 0
    const offsetY = animation.offset?.y || 0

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

    // Ajustar path con offset
    const adjustPathForOffset = (pathString, offsetX, offsetY) => {
      if (!offsetX && !offsetY) return pathString
      return pathString.replace(/([MLC])\s*([-\d.]+)\s+([-\d.]+)/g, (match, command, x, y) => {
        const adjustedX = parseFloat(x) + offsetX
        const adjustedY = parseFloat(y) + offsetY
        return `${command} ${adjustedX} ${adjustedY}`
      })
    }

    // Crear paths para cada contorno
    animation.paths.forEach((pathData, index) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      const adjustedPath = adjustPathForOffset(pathData.path, offsetX, offsetY)
      path.setAttribute('d', adjustedPath)
      path.setAttribute('fill', 'none')
      path.setAttribute('stroke', outlineColor)
      path.setAttribute('stroke-width', '2.5')
      path.setAttribute('stroke-linecap', 'round')
      path.setAttribute('stroke-linejoin', 'round')
      path.setAttribute('class', 'logo-stroke')
      path.style.opacity = '0'

      // Calcular longitud del path para animación stroke-dasharray
      const pathLength = pathData.length || 1000
      path.style.strokeDasharray = pathLength
      path.style.strokeDashoffset = pathLength

      // Agregar filtros de resplandor
      const defs = svgLayer.querySelector('defs') || document.createElementNS('http://www.w3.org/2000/svg', 'defs')
      if (!svgLayer.querySelector('defs')) {
        svgLayer.appendChild(defs)
      }

      const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter')
      filter.setAttribute('id', `outline-glow-${index}`)

      const feGaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur')
      feGaussianBlur.setAttribute('stdDeviation', '3')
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

      path.setAttribute('filter', `url(#outline-glow-${index})`)
      svgLayer.appendChild(path)
    })

    container.appendChild(svgLayer)
    outlineLayersRef.current.push(svgLayer)

    // Iniciar animación
    setTimeout(() => {
      playPathOutlineAnimation(svgLayer)
    }, 100)
  }, [playPathOutlineAnimation])

  // Crear efecto de delineado estilo LoadingLogo
  const createOutlineEffect = useCallback((animation) => {
    if (!containerRef.current) return

    const container = containerRef.current

    // Limpiar capas anteriores
    outlineLayersRef.current.forEach(layer => {
      if (layer.parentNode) {
        layer.parentNode.removeChild(layer)
      }
    })
    outlineLayersRef.current = []

    // Obtener el SVG original o la imagen
    let sourceSvg = null
    if (svgElement) {
      sourceSvg = svgElement
    } else if (imageRef.current) {
      // Si es una imagen, necesitamos procesarla primero
      // Por ahora, usamos el análisis de diseño
      if (!animation.paths || animation.paths.length === 0) {
        console.warn('No hay paths para el delineado')
        return
      }
    } else {
      return
    }

    // Si tenemos SVG, procesarlo directamente
    if (sourceSvg) {
      createSVGOutlineEffect(sourceSvg, container)
    } else if (animation.paths) {
      // Si tenemos paths del análisis, crear delineado desde paths
      createPathOutlineEffect(animation, container)
    }
  }, [svgElement, createSVGOutlineEffect, createPathOutlineEffect])

  // Cargar animación de delineado si es necesario
  useEffect(() => {
    if (animationId === 'outline' && (imageUrl || svgElement)) {
      const loadOutlineAnimation = async () => {
        try {
          const dynamicAnimation = await generateDynamicAnimation(imageUrl, svgElement, 'outline')
          setOutlineAnimation(dynamicAnimation)
        } catch (error) {
          console.error('Error cargando animación de delineado:', error)
        }
      }
      loadOutlineAnimation()
    } else {
      setOutlineAnimation(null)
    }
  }, [animationId, imageUrl, svgElement])

  // Aplicar animación de delineado
  useEffect(() => {
    if (animationId === 'outline' && outlineAnimation && containerRef.current) {
      // Ocultar el logo original al inicio para el efecto de delineado
      if (imageRef.current) {
        imageRef.current.style.opacity = '0'
      }
      
      createOutlineEffect(outlineAnimation)
    } else {
      // Limpiar capas de delineado
      outlineLayersRef.current.forEach(layer => {
        if (layer.parentNode) {
          layer.parentNode.removeChild(layer)
        }
      })
      outlineLayersRef.current = []
      
      // Restaurar visibilidad del logo original
      if (imageRef.current) {
        imageRef.current.style.opacity = '1'
      }
    }
  }, [animationId, outlineAnimation, createOutlineEffect])

  useEffect(() => {
    if (animationId && animationId !== 'outline' && imageRef.current) {
      const img = imageRef.current
      
      const applyWhenReady = () => {
        if (img.offsetWidth > 0 && img.offsetHeight > 0) {
          setTimeout(() => {
            applyAnimation(animationId)
          }, 150)
        } else {
          setTimeout(applyWhenReady, 100)
        }
      }

      if (img.complete && img.naturalWidth > 0) {
        applyWhenReady()
      } else {
        img.onload = applyWhenReady
      }
    }
  }, [animationId, imageUrl, svgElement, applyAnimation])

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        animationRef.current.cancel()
      }
      outlineLayersRef.current.forEach(layer => {
        if (layer.parentNode) {
          layer.parentNode.removeChild(layer)
        }
      })
      outlineLayersRef.current = []
    }
  }, [])

  // Ocultar logo original cuando se aplica outline
  const logoStyle = animationId === 'outline' 
    ? { opacity: 0 } 
    : { opacity: 1 }

  return (
    <div className="animated-logo-classic-container" ref={containerRef}>
      {imageUrl ? (
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Animated Logo"
          className="animated-logo-classic-image"
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
            display: 'block',
            margin: '0 auto',
            willChange: 'transform, opacity, filter',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            transformOrigin: 'center center',
            ...logoStyle
          }}
        />
      ) : svgElement ? (
        <div
          ref={imageRef}
          className="animated-logo-classic-svg"
          style={logoStyle}
          dangerouslySetInnerHTML={{ __html: new XMLSerializer().serializeToString(svgElement) }}
        />
      ) : (
        <div className="animated-logo-classic-placeholder">
          Carga una imagen para ver las animaciones
        </div>
      )}
    </div>
  )
}

export default AnimatedLogoWithClassic

