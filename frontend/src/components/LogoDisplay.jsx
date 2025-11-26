import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useEnterAnimation } from '../hooks/useAnimation'
import { createWebAnimation } from '../utils/animations'
import Extrusion3D from './3DEffects/Extrusion3D'
import Logo3D from './3DEffects/Logo3D'
import './LogoDisplay.css'

function LogoDisplay({ loadedImage, loadedImageUrl, selectedAnimation }) {
  const [logoLoaded, setLogoLoaded] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const [showExtrusion, setShowExtrusion] = useState(false)
  const [showLogo3D, setShowLogo3D] = useState(false)
  const [svgElement, setSvgElement] = useState(null)
  const imageRef = useRef(null)
  const animationRef = useRef(null)
  const containerRef = useEnterAnimation('fade', 200)
  const svgContainerRef = useRef(null)
  
  // Detectar SVG cuando se renderiza
  useEffect(() => {
    if (logoLoaded && !loadedImageUrl && svgContainerRef.current) {
      const svg = svgContainerRef.current.querySelector('svg')
      if (svg) {
        setSvgElement(svg)
      }
    } else {
      setSvgElement(null)
    }
  }, [logoLoaded, loadedImageUrl])

  useEffect(() => {
    // Cargar logo inicial si no hay imagen cargada
    if (!loadedImage) {
      loadLogo()
    } else {
      setLogoLoaded(true)
    }
  }, [loadedImage])

  const loadLogo = async () => {
    try {
      // Aquí se cargará el logo desde el backend o archivo local
      setLogoLoaded(true)
    } catch (error) {
      console.error('Error cargando logo:', error)
    }
  }

  // Función de fallback para animación manual usando requestAnimationFrame
  const animateManually = useCallback((element, keyframes, options, onFinish) => {
    if (!element || !keyframes || keyframes.length === 0) {
      console.error('❌ No se puede animar: elemento o keyframes inválidos')
      if (onFinish) onFinish()
      return
    }

    const duration = options.duration || 1000
    const easing = options.easing || 'ease'
    const iterations = options.iterations || 1
    const startTime = performance.now()
    let currentIteration = 0

    // Aplicar estado inicial
    const initialKeyframe = keyframes[0]
    Object.keys(initialKeyframe).forEach(prop => {
      if (prop === 'transform') {
        element.style.transform = initialKeyframe[prop]
      } else if (prop === 'opacity') {
        element.style.opacity = initialKeyframe[prop]
      } else if (prop === 'filter') {
        element.style.filter = initialKeyframe[prop]
      } else if (prop === 'clipPath') {
        element.style.clipPath = initialKeyframe[prop]
      }
    })

    // Función de easing
    const easeFunction = (t) => {
      if (easing === 'linear') return t
      if (easing === 'ease-in') return t * t
      if (easing === 'ease-out') return t * (2 - t)
      if (easing === 'ease-in-out') return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
      if (easing.startsWith('cubic-bezier')) {
        // Simplificado para cubic-bezier
        return t * t * (3 - 2 * t)
      }
      return t * (2 - t) // ease-out por defecto
    }

    // Función de animación
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easedProgress = easeFunction(progress)

      // Calcular keyframe actual
      const keyframeIndex = Math.floor(easedProgress * (keyframes.length - 1))
      const currentKeyframe = keyframes[Math.min(keyframeIndex, keyframes.length - 1)]
      const nextKeyframe = keyframes[Math.min(keyframeIndex + 1, keyframes.length - 1)]

      // Interpolar entre keyframes
      const keyframeProgress = (easedProgress * (keyframes.length - 1)) % 1

      // Aplicar propiedades interpoladas
      Object.keys(currentKeyframe).forEach(prop => {
        if (prop === 'transform') {
          element.style.transform = currentKeyframe[prop]
        } else if (prop === 'opacity') {
          const start = parseFloat(currentKeyframe[prop]) || 1
          const end = parseFloat(nextKeyframe?.[prop]) || 1
          element.style.opacity = start + (end - start) * keyframeProgress
        } else if (prop === 'filter') {
          element.style.filter = currentKeyframe[prop]
        } else if (prop === 'clipPath') {
          element.style.clipPath = currentKeyframe[prop]
        }
      })

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        // Animación completada
        currentIteration++
        if (currentIteration < iterations) {
          // Reiniciar para siguiente iteración
          const newStartTime = performance.now()
          const restart = (currentTime) => {
            const elapsed = currentTime - newStartTime
            const progress = Math.min(elapsed / duration, 1)
            const easedProgress = easeFunction(progress)
            const keyframeIndex = Math.floor(easedProgress * (keyframes.length - 1))
            const currentKeyframe = keyframes[Math.min(keyframeIndex, keyframes.length - 1)]

            Object.keys(currentKeyframe).forEach(prop => {
              if (prop === 'transform') {
                element.style.transform = currentKeyframe[prop]
              } else if (prop === 'opacity') {
                element.style.opacity = currentKeyframe[prop]
              } else if (prop === 'filter') {
                element.style.filter = currentKeyframe[prop]
              } else if (prop === 'clipPath') {
                element.style.clipPath = currentKeyframe[prop]
              }
            })

            if (progress < 1) {
              requestAnimationFrame(restart)
            } else {
              currentIteration++
              if (currentIteration < iterations) {
                animateManually(element, keyframes, options, onFinish)
              } else {
                console.log('✅ Animación manual finalizada')
                if (onFinish) onFinish()
                if (element) {
                  element.classList.remove('animating')
                }
              }
            }
          }
          requestAnimationFrame(restart)
        } else {
          console.log('✅ Animación manual finalizada')
          if (onFinish) onFinish()
          if (element) {
            element.classList.remove('animating')
          }
        }
      }
    }

    requestAnimationFrame(animate)
  }, [])

  const applyAnimation = useCallback((animationId) => {
    if (!imageRef.current) {
      console.warn('imageRef.current no está disponible')
      return
    }

    const img = imageRef.current
    console.log('Aplicando animación:', animationId, 'a elemento:', img)

    // Cancelar animación anterior
    if (animationRef.current) {
      animationRef.current.cancel()
    }

    // Resetear estilos inline que puedan interferir
    // Usar getComputedStyle para obtener el estado actual
    const computedStyle = window.getComputedStyle(img)
    console.log('Estado inicial del elemento:', {
      transform: computedStyle.transform,
      opacity: computedStyle.opacity,
      filter: computedStyle.filter,
      width: img.offsetWidth,
      height: img.offsetHeight,
      display: computedStyle.display,
      visibility: computedStyle.visibility
    })
    
    // Limpiar estilos inline pero mantener los estilos CSS base
    img.style.transform = ''
    img.style.opacity = ''
    img.style.filter = ''
    img.style.clipPath = ''
    
    // Asegurar que el elemento sea visible y tenga dimensiones
    if (img.offsetWidth === 0 || img.offsetHeight === 0) {
      console.warn('⚠️ El elemento no tiene dimensiones:', {
        width: img.offsetWidth,
        height: img.offsetHeight,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight
      })
    }

    // Agregar atributo data-animation para estilos CSS
    img.setAttribute('data-animation', animationId)
    img.classList.add('animating')

    // Asegurar que el elemento tenga las propiedades necesarias
    img.style.willChange = 'transform, opacity, filter'
    img.style.transformStyle = 'preserve-3d'
    img.style.backfaceVisibility = 'hidden'
    img.style.display = 'block'
    img.style.margin = '0 auto'

    let keyframes, options

    switch (animationId) {
      case 'extrusion3d':
        // Activar extrusión 3D
        setShowExtrusion(true)
        setIsAnimating(true)
        return // No aplicar animación normal, usar extrusión
      case 'videobolt':
        // Animación estilo VideoBolt Premium con múltiples efectos
        // Basada en: https://editor.videobolt.net/64872354a0f5d53ace808a9d/690fb1a70592d441cb934262
        // Efectos profesionales: entrada dramática, brillos, rotación 3D, y rebote elástico
        
        // Configurar el contenedor para efectos 3D
        if (img.parentElement) {
          const container = img.parentElement
          if (container) {
            container.style.perspective = '1200px'
            container.style.transformStyle = 'preserve-3d'
            container.style.perspectiveOrigin = 'center center'
          }
        }
        
        // Asegurar que el elemento tenga dimensiones antes de animar
        if (img.offsetWidth === 0 || img.offsetHeight === 0) {
          console.warn('El elemento no tiene dimensiones, esperando...')
          setTimeout(() => {
            if (img.offsetWidth > 0 && img.offsetHeight > 0) {
              applyAnimation(animationId)
            }
          }, 100)
          return
        }
        
        keyframes = [
          { 
            transform: 'scale(0) rotateY(-90deg) rotateX(-20deg) translateZ(-100px)', 
            opacity: 0,
            filter: 'brightness(0) blur(20px) drop-shadow(0 0 0px rgba(255, 215, 0, 0)) saturate(0%)'
          },
          { 
            transform: 'scale(1.4) rotateY(90deg) rotateX(20deg) translateZ(80px)', 
            opacity: 0.7,
            filter: 'brightness(2.5) blur(10px) drop-shadow(0 0 40px rgba(255, 215, 0, 1)) saturate(150%)'
          },
          { 
            transform: 'scale(0.9) rotateY(270deg) rotateX(-10deg) translateZ(-30px)', 
            opacity: 0.95,
            filter: 'brightness(1.8) blur(4px) drop-shadow(0 0 30px rgba(255, 215, 0, 0.9)) saturate(120%)'
          },
          { 
            transform: 'scale(1.15) rotateY(360deg) rotateX(5deg) translateZ(40px)', 
            opacity: 1,
            filter: 'brightness(1.6) blur(1px) drop-shadow(0 0 35px rgba(255, 215, 0, 0.8)) saturate(110%)'
          },
          { 
            transform: 'scale(0.98) rotateY(360deg) rotateX(-2deg) translateZ(10px)', 
            opacity: 1,
            filter: 'brightness(1.4) blur(0px) drop-shadow(0 0 25px rgba(255, 215, 0, 0.7)) saturate(105%)'
          },
          { 
            transform: 'scale(1.05) rotateY(360deg) rotateX(0deg) translateZ(20px)', 
            opacity: 1,
            filter: 'brightness(1.5) blur(0px) drop-shadow(0 0 30px rgba(255, 215, 0, 0.75)) saturate(108%)'
          },
          { 
            transform: 'scale(1) rotateY(360deg) rotateX(0deg) translateZ(0)', 
            opacity: 1,
            filter: 'brightness(1.3) blur(0px) drop-shadow(0 0 20px rgba(255, 215, 0, 0.6)) saturate(100%)'
          }
        ]
        options = { duration: 4000, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', iterations: 1 }
        
        // Agregar efectos adicionales con CSS
        img.style.willChange = 'transform, opacity, filter'
        img.style.transition = 'none' // Sin transiciones que interfieran
        img.style.transformStyle = 'preserve-3d'
        img.style.backfaceVisibility = 'hidden'
        img.style.transformOrigin = 'center center'
        break
      case 'videobolt2':
        // Animación VideoBolt Pro - Estilo alternativo
        // Basada en: https://editor.videobolt.net/63eb8a3d08f6cb30da173d78/690fb4c7036c190a6a2862a9
        // Efectos profesionales: entrada suave, rotación 3D elegante, y efectos de brillo
        
        // Configurar el contenedor para efectos 3D
        if (img.parentElement) {
          const container = img.parentElement
          if (container) {
            container.style.perspective = '1500px'
            container.style.transformStyle = 'preserve-3d'
            container.style.perspectiveOrigin = 'center center'
          }
        }
        
        // Asegurar que el elemento tenga dimensiones antes de animar
        if (img.offsetWidth === 0 || img.offsetHeight === 0) {
          console.warn('El elemento no tiene dimensiones, esperando...')
          setTimeout(() => {
            if (img.offsetWidth > 0 && img.offsetHeight > 0) {
              applyAnimation(animationId)
            }
          }, 100)
          return
        }
        
        keyframes = [
          { 
            transform: 'scale(0.3) rotateY(-180deg) rotateX(30deg) translateZ(-150px)', 
            opacity: 0,
            filter: 'brightness(0) blur(25px) drop-shadow(0 0 0px rgba(0, 212, 255, 0)) saturate(0%)'
          },
          { 
            transform: 'scale(1.5) rotateY(0deg) rotateX(-15deg) translateZ(100px)', 
            opacity: 0.8,
            filter: 'brightness(2.2) blur(12px) drop-shadow(0 0 50px rgba(0, 212, 255, 0.9)) saturate(180%)'
          },
          { 
            transform: 'scale(0.85) rotateY(180deg) rotateX(10deg) translateZ(-50px)', 
            opacity: 0.9,
            filter: 'brightness(1.9) blur(6px) drop-shadow(0 0 40px rgba(0, 212, 255, 0.8)) saturate(140%)'
          },
          { 
            transform: 'scale(1.2) rotateY(270deg) rotateX(-5deg) translateZ(60px)', 
            opacity: 1,
            filter: 'brightness(1.7) blur(2px) drop-shadow(0 0 45px rgba(0, 212, 255, 0.85)) saturate(130%)'
          },
          { 
            transform: 'scale(0.95) rotateY(360deg) rotateX(3deg) translateZ(15px)', 
            opacity: 1,
            filter: 'brightness(1.5) blur(0px) drop-shadow(0 0 35px rgba(0, 212, 255, 0.75)) saturate(115%)'
          },
          { 
            transform: 'scale(1.08) rotateY(360deg) rotateX(-1deg) translateZ(30px)', 
            opacity: 1,
            filter: 'brightness(1.6) blur(0px) drop-shadow(0 0 40px rgba(0, 212, 255, 0.8)) saturate(120%)'
          },
          { 
            transform: 'scale(1) rotateY(360deg) rotateX(0deg) translateZ(0)', 
            opacity: 1,
            filter: 'brightness(1.4) blur(0px) drop-shadow(0 0 30px rgba(0, 212, 255, 0.7)) saturate(110%)'
          }
        ]
        options = { duration: 4500, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', iterations: 1 }
        
        // Agregar efectos adicionales con CSS
        img.style.willChange = 'transform, opacity, filter'
        img.style.transition = 'none'
        img.style.transformStyle = 'preserve-3d'
        img.style.backfaceVisibility = 'hidden'
        img.style.transformOrigin = 'center center'
        break
      case 'flip':
        keyframes = [
          { transform: 'rotateY(0deg) scale(1)' },
          { transform: 'rotateY(180deg) scale(0.9)' },
          { transform: 'rotateY(360deg) scale(1)' }
        ]
        options = { duration: 2000, easing: 'ease-in-out', iterations: 1 }
        break
      case 'reveal':
        keyframes = [
          { clipPath: 'inset(0% 0% 0% 100%)', opacity: 0 },
          { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
        ]
        options = { duration: 1500, easing: 'ease-out', iterations: 1 }
        break
      case 'rotate':
        keyframes = [
          { transform: 'rotate(0deg) scale(1)' },
          { transform: 'rotate(360deg) scale(1)' }
        ]
        options = { duration: 3000, easing: 'linear', iterations: Infinity }
        break
      case 'pulse':
        keyframes = [
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(1.1)', opacity: 0.9 },
          { transform: 'scale(1)', opacity: 1 }
        ]
        options = { duration: 1500, easing: 'ease-in-out', iterations: Infinity }
        break
      case 'wave':
        keyframes = [
          { transform: 'translateY(0px) rotate(0deg)' },
          { transform: 'translateY(-10px) rotate(5deg)' },
          { transform: 'translateY(0px) rotate(0deg)' },
          { transform: 'translateY(10px) rotate(-5deg)' },
          { transform: 'translateY(0px) rotate(0deg)' }
        ]
        options = { duration: 2000, easing: 'ease-in-out', iterations: Infinity }
        break
      case 'bounce':
        keyframes = [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-30px) scale(1.1)' },
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-15px) scale(1.05)' },
          { transform: 'translateY(0) scale(1)' }
        ]
        options = { duration: 2000, easing: 'ease-out', iterations: 1 }
        break
      default:
        keyframes = [
          { opacity: 0, transform: 'scale(0.8)' },
          { opacity: 1, transform: 'scale(1)' }
        ]
        options = { duration: 1000, easing: 'ease-out', iterations: 1 }
    }

    setIsAnimating(true)
    
    // Intentar usar Web Animations API primero
    let animation = null
    try {
      if (img.animate) {
        animation = img.animate(keyframes, {
          duration: options.duration || 1000,
          easing: options.easing || 'ease',
          iterations: options.iterations || 1,
          fill: 'both'
        })
        
        if (animation) {
          animationRef.current = animation
          console.log('✅ Animación Web API creada:', animation)
          
          animation.onfinish = () => {
            console.log('✅ Animación finalizada')
            setIsAnimating(false)
            if (img) {
              img.classList.remove('animating')
            }
          }
          
          animation.onerror = (error) => {
            console.error('❌ Error en animación:', error)
            // Fallback a animación manual
            animateManually(img, keyframes, options, () => {
              setIsAnimating(false)
            })
          }
          
          // Verificar que la animación esté ejecutándose
          if (animation.playState === 'idle') {
            animation.play()
          }
          
          return // Salir si la animación Web API funciona
        }
      }
    } catch (error) {
      console.warn('⚠️ Web Animations API falló, usando fallback:', error)
    }
    
    // Fallback: animación manual usando requestAnimationFrame
    animateManually(img, keyframes, options, () => {
      setIsAnimating(false)
    })
  }, [])

  useEffect(() => {
    // Si se selecciona extrusión 3D, activarla
    if (selectedAnimation === 'extrusion3d') {
      setShowExtrusion(true)
      return
    } else {
      setShowExtrusion(false)
    }
    
    // Aplicar animación cuando se selecciona una y la imagen está cargada
    if (selectedAnimation && loadedImageUrl && imageRef.current) {
      const img = imageRef.current
      
      // Función para aplicar la animación cuando la imagen esté lista
      const applyWhenReady = () => {
        // Verificar que la imagen tenga dimensiones
        if (img.offsetWidth > 0 && img.offsetHeight > 0) {
          console.log('Imagen lista, aplicando animación:', selectedAnimation)
          setTimeout(() => {
            applyAnimation(selectedAnimation)
          }, 150)
        } else {
          console.warn('Imagen sin dimensiones, reintentando...')
          setTimeout(applyWhenReady, 100)
        }
      }
      
      if (img.complete && img.naturalWidth > 0) {
        // La imagen ya está cargada
        applyWhenReady()
      } else {
        // Esperar a que la imagen se cargue
        img.onload = applyWhenReady
      }
    }
  }, [selectedAnimation, loadedImageUrl, applyAnimation])

  const handlePlay = () => {
    if (selectedAnimation) {
      applyAnimation(selectedAnimation)
    } else {
      alert('Por favor, selecciona una animación primero')
    }
  }

  const handleReset = () => {
    if (animationRef.current) {
      animationRef.current.cancel()
      setIsAnimating(false)
    }
    if (imageRef.current) {
      imageRef.current.style.transform = ''
      imageRef.current.style.opacity = ''
      imageRef.current.style.clipPath = ''
      imageRef.current.style.filter = ''
      imageRef.current.removeAttribute('data-animation')
      imageRef.current.classList.remove('animating')
    }
    setShowExtrusion(false)
    setShowLogo3D(false)
  }

  return (
    <div className="logo-section" ref={containerRef}>
      <div className="scene-3d" id="scene3D">
        <div className="logo-container" id="logoContainer">
          <div id="svgContainer" className="svg-container" ref={svgContainerRef}>
            {showLogo3D ? (
              <Logo3D 
                imageUrl={loadedImageUrl}
                svgElement={svgElement}
                depth={0.5}
              />
            ) : showExtrusion && loadedImageUrl ? (
              <Extrusion3D 
                imageUrl={loadedImageUrl}
                depth={80}
                layers={25}
                rotationX={0}
                rotationY={0}
              />
            ) : loadedImageUrl ? (
              <img 
                ref={imageRef}
                src={loadedImageUrl} 
                alt={loadedImage?.name || 'Logo cargado'} 
                style={{ 
                  maxWidth: '100%', 
                  maxHeight: '100%', 
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                  display: 'block',
                  margin: '0 auto',
                  willChange: 'transform, opacity, filter',
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden'
                }}
                className={isAnimating ? 'animating' : ''}
                onLoad={() => {
                  console.log('Imagen cargada:', imageRef.current)
                  // Si hay una animación seleccionada, aplicarla después de cargar
                  if (selectedAnimation && imageRef.current && selectedAnimation !== 'extrusion3d') {
                    setTimeout(() => {
                      applyAnimation(selectedAnimation)
                    }, 200)
                  }
                }}
              />
            ) : logoLoaded ? (
              <svg width="400" height="400" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
                <text x="200" y="200" textAnchor="middle" dominantBaseline="middle" 
                      fill="#00d4ff" fontSize="60" fontFamily="Arial, sans-serif">
                  Logo Animation Studio
                </text>
              </svg>
            ) : (
              <div className="loading">Cargando logo...</div>
            )}
          </div>
        </div>
      </div>
      
      <div className="controls">
        <button 
          id="playBtn" 
          className="btn"
          onClick={handlePlay}
          disabled={!selectedAnimation || !loadedImageUrl}
        >
          ▶️ Reproducir Animación
        </button>
        <button 
          id="convert3DBtn" 
          className="btn"
          onClick={() => {
            if (loadedImageUrl) {
              setShowLogo3D(!showLogo3D)
              setShowExtrusion(false)
              if (animationRef.current) {
                animationRef.current.cancel()
                setIsAnimating(false)
              }
            } else {
              alert('Por favor, carga una imagen primero')
            }
          }}
          disabled={!loadedImageUrl}
          style={{
            background: showLogo3D ? 'rgba(0, 212, 255, 0.5)' : 'rgba(0, 212, 255, 0.3)'
          }}
        >
          {showLogo3D ? '🔄 Volver a 2D' : '🎯 Convertir a 3D'}
        </button>
        <button 
          id="resetBtn" 
          className="btn secondary"
          onClick={handleReset}
        >
          🔄 Resetear
        </button>
      </div>
      {selectedAnimation && (
        <div className="animation-info">
          <p>Animación seleccionada: <strong>{selectedAnimation}</strong></p>
        </div>
      )}
    </div>
  )
}

export default LogoDisplay

