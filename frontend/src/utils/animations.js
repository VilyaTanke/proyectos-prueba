/**
 * Utilidades de animación basadas en mejores prácticas
 * Referencia: https://difuso.es/animaciones-pagina-web/
 */

/**
 * Web Animations API - Moderna y performante
 * Permite crear animaciones directamente en JavaScript
 */
export const createWebAnimation = (element, keyframes, options = {}) => {
  if (!element) {
    console.warn('createWebAnimation: elemento no válido')
    return null
  }
  
  // Verificar que el elemento esté en el DOM
  if (!element.isConnected) {
    console.warn('createWebAnimation: elemento no está en el DOM')
    return null
  }
  
  const defaultOptions = {
    duration: 1000,
    iterations: 1,
    easing: 'ease',
    fill: 'both', // Cambiar a 'both' para mantener estado inicial y final
    ...options
  };
  
  try {
    // Verificar que el navegador soporte Web Animations API
    if (!element.animate) {
      console.error('Web Animations API no está soportada en este navegador')
      return null
    }
    
    const animation = element.animate(keyframes, defaultOptions)
    
    if (!animation) {
      console.error('No se pudo crear la animación')
      return null
    }
    
    console.log('✅ Animación creada exitosamente:', {
      element,
      keyframesCount: keyframes.length,
      options: defaultOptions,
      animationState: animation.playState,
      animation
    })
    
    // Asegurar que la animación se reproduzca
    if (animation.playState === 'idle') {
      animation.play()
    }
    
    return animation
  } catch (error) {
    console.error('❌ Error creando animación:', error)
    console.error('Stack:', error.stack)
    return null
  }
};

/**
 * Animación de bounce usando Web Animations API
 */
export const bounceAnimation = (element) => {
  return createWebAnimation(
    element,
    [
      { transform: 'translateY(0)' },
      { transform: 'translateY(-30px)' },
      { transform: 'translateY(0)' },
      { transform: 'translateY(-15px)' },
      { transform: 'translateY(0)' }
    ],
    {
      duration: 2000,
      iterations: Infinity,
      easing: 'ease-in-out'
    }
  );
};

/**
 * Animación de fade in
 */
export const fadeInAnimation = (element, duration = 500) => {
  return createWebAnimation(
    element,
    [
      { opacity: 0 },
      { opacity: 1 }
    ],
    { duration, easing: 'ease-in' }
  );
};

/**
 * Animación de slide in desde abajo
 */
export const slideInFromBottom = (element, distance = 100) => {
  return createWebAnimation(
    element,
    [
      { transform: `translateY(${distance}px)`, opacity: 0 },
      { transform: 'translateY(0)', opacity: 1 }
    ],
    {
      duration: 800,
      easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    }
  );
};

/**
 * Animación de escala (zoom in)
 */
export const scaleInAnimation = (element, fromScale = 0.5) => {
  return createWebAnimation(
    element,
    [
      { transform: `scale(${fromScale})`, opacity: 0 },
      { transform: 'scale(1)', opacity: 1 }
    ],
    {
      duration: 600,
      easing: 'ease-out'
    }
  );
};

/**
 * Animación de rotación 3D
 */
export const rotate3DAnimation = (element, degrees = 360) => {
  return createWebAnimation(
    element,
    [
      { transform: 'rotateY(0deg)' },
      { transform: `rotateY(${degrees}deg)` }
    ],
    {
      duration: 2000,
      easing: 'ease-in-out'
    }
  );
};

/**
 * Animación de pulso (para elementos importantes)
 */
export const pulseAnimation = (element) => {
  return createWebAnimation(
    element,
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.05)' },
      { transform: 'scale(1)' }
    ],
    {
      duration: 1500,
      iterations: Infinity,
      easing: 'ease-in-out'
    }
  );
};

/**
 * Animación de shimmer (brillo que recorre)
 */
export const shimmerAnimation = (element) => {
  return createWebAnimation(
    element,
    [
      { backgroundPosition: '-200% 0' },
      { backgroundPosition: '200% 0' }
    ],
    {
      duration: 2000,
      iterations: Infinity,
      easing: 'linear'
    }
  );
};

/**
 * Optimización: Usar will-change para mejorar rendimiento
 */
export const optimizeForAnimation = (element) => {
  if (element) {
    element.style.willChange = 'transform, opacity';
    // Remover will-change después de la animación para liberar recursos
    setTimeout(() => {
      element.style.willChange = 'auto';
    }, 1000);
  }
};

/**
 * Verificar si el dispositivo soporta animaciones complejas
 * Para priorizar rendimiento en móviles
 */
export const shouldUseReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Crear animación adaptativa según preferencias del usuario
 */
export const createAdaptiveAnimation = (element, keyframes, options) => {
  if (shouldUseReducedMotion()) {
    // Para usuarios que prefieren movimiento reducido, usar animaciones más simples
    return createWebAnimation(
      element,
      [
        { opacity: 0 },
        { opacity: 1 }
      ],
      { duration: 300, ...options }
    );
  }
  
  return createWebAnimation(element, keyframes, options);
};

/**
 * Animación de stagger (efecto cascada)
 */
export const staggerAnimation = (elements, animationFn, delay = 100) => {
  if (!Array.isArray(elements)) {
    elements = Array.from(elements);
  }
  
  return elements.map((element, index) => {
    setTimeout(() => {
      animationFn(element);
    }, index * delay);
  });
};

/**
 * Combinar múltiples animaciones
 */
export const combineAnimations = (element, animations) => {
  return Promise.all(
    animations.map(anim => {
      if (typeof anim === 'function') {
        return anim(element);
      }
      return createWebAnimation(element, anim.keyframes, anim.options);
    })
  );
};

