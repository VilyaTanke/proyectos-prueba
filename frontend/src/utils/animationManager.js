/**
 * Sistema centralizado de gestión de animaciones
 * Maneja todas las animaciones de forma consistente y robusta
 */

class AnimationManager {
  constructor() {
    this.activeAnimations = new Map()
    this.animationQueue = []
    this.isProcessing = false
  }

  /**
   * Preprocesa una imagen o SVG para asegurar que esté lista para animar
   */
  async preprocessElement(element) {
    if (!element) {
      throw new Error('Elemento no válido')
    }

    // Si es una imagen, esperar a que cargue
    if (element.tagName === 'IMG') {
      if (!element.complete || element.naturalWidth === 0) {
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            reject(new Error('Timeout esperando carga de imagen'))
          }, 5000)

          element.onload = () => {
            clearTimeout(timeout)
            resolve()
          }
          element.onerror = () => {
            clearTimeout(timeout)
            reject(new Error('Error cargando imagen'))
          }

          // Si ya está cargada, resolver inmediatamente
          if (element.complete && element.naturalWidth > 0) {
            clearTimeout(timeout)
            resolve()
          }
        })
      }

      // Verificar dimensiones
      if (element.offsetWidth === 0 || element.offsetHeight === 0) {
        throw new Error('Imagen sin dimensiones válidas')
      }
    }

    // Asegurar que el elemento esté en el DOM
    if (!element.isConnected) {
      throw new Error('Elemento no está en el DOM')
    }

    // Configurar propiedades de optimización
    element.style.willChange = 'transform, opacity, filter'
    element.style.transformStyle = 'preserve-3d'
    element.style.backfaceVisibility = 'hidden'
    element.style.transformOrigin = 'center center'

    return element
  }

  /**
   * Cancela todas las animaciones activas de un elemento
   */
  cancelAll(element) {
    const elementId = this.getElementId(element)
    const animations = this.activeAnimations.get(elementId) || []

    animations.forEach(anim => {
      try {
        if (anim && typeof anim.cancel === 'function') {
          anim.cancel()
        }
      } catch (e) {
        console.warn('Error cancelando animación:', e)
      }
    })

    this.activeAnimations.delete(elementId)
  }

  /**
   * Obtiene un ID único para el elemento
   */
  getElementId(element) {
    if (!element._animationId) {
      element._animationId = `anim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }
    return element._animationId
  }

  /**
   * Aplica una animación de forma robusta
   */
  async applyAnimation(element, animationConfig) {
    try {
      // Preprocesar elemento
      const processedElement = await this.preprocessElement(element)
      
      // Cancelar animaciones anteriores
      this.cancelAll(processedElement)

      const elementId = this.getElementId(processedElement)

      // Resetear estilos
      processedElement.style.transform = ''
      processedElement.style.opacity = ''
      processedElement.style.filter = ''

      // Aplicar animación
      const animation = processedElement.animate(
        animationConfig.keyframes,
        {
          duration: animationConfig.duration || 1000,
          easing: animationConfig.easing || 'ease',
          iterations: animationConfig.iterations || 1,
          fill: animationConfig.fill || 'both',
          delay: animationConfig.delay || 0
        }
      )

      // Registrar animación
      if (!this.activeAnimations.has(elementId)) {
        this.activeAnimations.set(elementId, [])
      }
      this.activeAnimations.get(elementId).push(animation)

      // Limpiar cuando termine
      animation.onfinish = () => {
        this.cleanup(elementId, animation)
        if (animationConfig.onFinish) {
          animationConfig.onFinish()
        }
      }

      animation.oncancel = () => {
        this.cleanup(elementId, animation)
      }

      return animation
    } catch (error) {
      console.error('Error aplicando animación:', error)
      throw error
    }
  }

  /**
   * Limpia animaciones completadas
   */
  cleanup(elementId, animation) {
    const animations = this.activeAnimations.get(elementId)
    if (animations) {
      const index = animations.indexOf(animation)
      if (index > -1) {
        animations.splice(index, 1)
      }
      if (animations.length === 0) {
        this.activeAnimations.delete(elementId)
      }
    }
  }

  /**
   * Aplica múltiples animaciones en secuencia
   */
  async applySequence(element, animations) {
    for (const anim of animations) {
      await this.applyAnimation(element, anim)
      if (anim.delayAfter) {
        await new Promise(resolve => setTimeout(resolve, anim.delayAfter))
      }
    }
  }

  /**
   * Aplica múltiples animaciones en paralelo
   */
  async applyParallel(element, animations) {
    return Promise.all(
      animations.map(anim => this.applyAnimation(element, anim))
    )
  }
}

// Instancia singleton
export const animationManager = new AnimationManager()

/**
 * Utilidad para crear keyframes de forma consistente
 */
export const createKeyframes = (frames) => {
  return frames.map(frame => {
    const keyframe = {}
    
    if (frame.transform) keyframe.transform = frame.transform
    if (frame.opacity !== undefined) keyframe.opacity = frame.opacity
    if (frame.filter) keyframe.filter = frame.filter
    if (frame.scale !== undefined) keyframe.transform = `scale(${frame.scale})`
    if (frame.rotate !== undefined) {
      const existing = keyframe.transform || ''
      keyframe.transform = existing ? `${existing} rotate(${frame.rotate}deg)` : `rotate(${frame.rotate}deg)`
    }
    if (frame.translateX !== undefined || frame.translateY !== undefined) {
      const existing = keyframe.transform || ''
      const x = frame.translateX || 0
      const y = frame.translateY || 0
      keyframe.transform = existing ? `${existing} translate(${x}px, ${y}px)` : `translate(${x}px, ${y}px)`
    }

    return keyframe
  })
}


