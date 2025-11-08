/**
 * Principios de Animación Web basados en mejores prácticas
 * Referencia: https://www.justinmind.com/es/diseno-web/animaciones
 * 
 * Principios clave:
 * 1. Animaciones con propósito
 * 2. Claridad y sencillez
 * 3. Calendario y flexibilización (timing y easing)
 * 4. Coherencia
 * 5. Accesibilidad
 */

/**
 * Verificar si el usuario prefiere movimiento reducido
 * Principio: Accesibilidad
 */
export const prefersReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Crear animación adaptativa según preferencias de accesibilidad
 * Principio: Accesibilidad
 */
export const createAccessibleAnimation = (element, keyframes, options) => {
  if (prefersReducedMotion()) {
    // Para usuarios que prefieren movimiento reducido
    // Usar animaciones más simples y rápidas
    return element.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 200, easing: 'ease-in-out', fill: 'forwards' }
    );
  }
  
  return element.animate(keyframes, options);
};

/**
 * Timing estándar para mantener coherencia
 * Principio: Coherencia
 */
export const ANIMATION_TIMING = {
  FAST: 200,
  NORMAL: 400,
  SLOW: 600,
  VERY_SLOW: 1000,
};

/**
 * Easing estándar para mantener coherencia
 * Principio: Coherencia y Calendario
 */
export const ANIMATION_EASING = {
  EASE_IN: 'cubic-bezier(0.4, 0, 1, 1)',
  EASE_OUT: 'cubic-bezier(0, 0, 0.2, 1)',
  EASE_IN_OUT: 'cubic-bezier(0.4, 0, 0.2, 1)',
  BOUNCE: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  SMOOTH: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
};

/**
 * Animación con propósito: Guiar al usuario
 * Principio: Animaciones con propósito
 */
export const createGuidingAnimation = (element, direction = 'up') => {
  const directions = {
    up: { from: { transform: 'translateY(20px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
    down: { from: { transform: 'translateY(-20px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
    left: { from: { transform: 'translateX(20px)', opacity: 0 }, to: { transform: 'translateX(0)', opacity: 1 } },
    right: { from: { transform: 'translateX(-20px)', opacity: 0 }, to: { transform: 'translateX(0)', opacity: 1 } },
  };
  
  const { from, to } = directions[direction] || directions.up;
  
  return createAccessibleAnimation(
    element,
    [from, to],
    {
      duration: ANIMATION_TIMING.NORMAL,
      easing: ANIMATION_EASING.EASE_OUT,
      fill: 'forwards'
    }
  );
};

/**
 * Animación con propósito: Confirmar acción
 * Principio: Animaciones con propósito
 */
export const createConfirmationAnimation = (element) => {
  return createAccessibleAnimation(
    element,
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.1)' },
      { transform: 'scale(1)' }
    ],
    {
      duration: ANIMATION_TIMING.FAST,
      easing: ANIMATION_EASING.BOUNCE,
      fill: 'forwards'
    }
  );
};

/**
 * Animación con propósito: Resaltar elemento importante
 * Principio: Animaciones con propósito
 */
export const createHighlightAnimation = (element) => {
  return createAccessibleAnimation(
    element,
    [
      { boxShadow: '0 0 0 rgba(0, 212, 255, 0)' },
      { boxShadow: '0 0 20px rgba(0, 212, 255, 0.6)' },
      { boxShadow: '0 0 0 rgba(0, 212, 255, 0)' }
    ],
    {
      duration: ANIMATION_TIMING.SLOW,
      easing: ANIMATION_EASING.EASE_IN_OUT,
      fill: 'forwards'
    }
  );
};

/**
 * Animación simple y clara: Fade in
 * Principio: Claridad y sencillez
 */
export const createSimpleFadeIn = (element, duration = ANIMATION_TIMING.NORMAL) => {
  return createAccessibleAnimation(
    element,
    [{ opacity: 0 }, { opacity: 1 }],
    {
      duration,
      easing: ANIMATION_EASING.EASE_OUT,
      fill: 'forwards'
    }
  );
};

/**
 * Animación simple y clara: Slide in
 * Principio: Claridad y sencillez
 */
export const createSimpleSlideIn = (element, from = 'bottom') => {
  const transforms = {
    bottom: { from: { transform: 'translateY(30px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
    top: { from: { transform: 'translateY(-30px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
    left: { from: { transform: 'translateX(-30px)', opacity: 0 }, to: { transform: 'translateX(0)', opacity: 1 } },
    right: { from: { transform: 'translateX(30px)', opacity: 0 }, to: { transform: 'translateX(0)', opacity: 1 } },
  };
  
  const { from: fromState, to: toState } = transforms[from] || transforms.bottom;
  
  return createAccessibleAnimation(
    element,
    [fromState, toState],
    {
      duration: ANIMATION_TIMING.NORMAL,
      easing: ANIMATION_EASING.SMOOTH,
      fill: 'forwards'
    }
  );
};

/**
 * Animación para logotipos e iconos
 * Principio: Logotipos, iconos e ilustraciones
 */
export const createLogoAnimation = (element, type = 'subtle') => {
  const animations = {
    subtle: {
      keyframes: [
        { transform: 'scale(1) rotate(0deg)' },
        { transform: 'scale(1.05) rotate(2deg)' },
        { transform: 'scale(1) rotate(0deg)' }
      ],
      duration: ANIMATION_TIMING.SLOW,
      easing: ANIMATION_EASING.EASE_IN_OUT
    },
    pulse: {
      keyframes: [
        { transform: 'scale(1)', opacity: 1 },
        { transform: 'scale(1.1)', opacity: 0.9 },
        { transform: 'scale(1)', opacity: 1 }
      ],
      duration: ANIMATION_TIMING.SLOW,
      easing: ANIMATION_EASING.EASE_IN_OUT,
      iterations: Infinity
    },
    rotate: {
      keyframes: [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(360deg)' }
      ],
      duration: ANIMATION_TIMING.VERY_SLOW,
      easing: ANIMATION_EASING.EASE_IN_OUT,
      iterations: Infinity
    }
  };
  
  const config = animations[type] || animations.subtle;
  
  return createAccessibleAnimation(
    element,
    config.keyframes,
    {
      duration: config.duration,
      easing: config.easing,
      iterations: config.iterations || 1,
      fill: 'forwards'
    }
  );
};

/**
 * Animación basada en eventos (scroll, click, hover)
 * Principio: Animaciones basadas en eventos con JavaScript
 */
export const createEventBasedAnimation = (element, eventType = 'scroll') => {
  const animations = {
    scroll: {
      keyframes: [
        { transform: 'translateY(50px)', opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 }
      ],
      options: {
        duration: ANIMATION_TIMING.SLOW,
        easing: ANIMATION_EASING.EASE_OUT,
        fill: 'forwards'
      }
    },
    click: {
      keyframes: [
        { transform: 'scale(1)' },
        { transform: 'scale(0.95)' },
        { transform: 'scale(1)' }
      ],
      options: {
        duration: ANIMATION_TIMING.FAST,
        easing: ANIMATION_EASING.BOUNCE,
        fill: 'forwards'
      }
    },
    hover: {
      keyframes: [
        { transform: 'translateY(0)' },
        { transform: 'translateY(-5px)' }
      ],
      options: {
        duration: ANIMATION_TIMING.FAST,
        easing: ANIMATION_EASING.EASE_OUT,
        fill: 'forwards'
      }
    }
  };
  
  const config = animations[eventType] || animations.scroll;
  
  return createAccessibleAnimation(
    element,
    config.keyframes,
    config.options
  );
};

/**
 * Jerarquía de animación: Determinar importancia
 * Principio: Jerarquía de animación
 */
export const ANIMATION_HIERARCHY = {
  PRIMARY: {
    duration: ANIMATION_TIMING.SLOW,
    easing: ANIMATION_EASING.SMOOTH,
    scale: 1.1
  },
  SECONDARY: {
    duration: ANIMATION_TIMING.NORMAL,
    easing: ANIMATION_EASING.EASE_OUT,
    scale: 1.05
  },
  TERTIARY: {
    duration: ANIMATION_TIMING.FAST,
    easing: ANIMATION_EASING.EASE_IN_OUT,
    scale: 1.02
  }
};

/**
 * Crear animación con jerarquía
 * Principio: Jerarquía de animación
 */
export const createHierarchicalAnimation = (element, hierarchy = 'SECONDARY') => {
  const config = ANIMATION_HIERARCHY[hierarchy] || ANIMATION_HIERARCHY.SECONDARY;
  
  return createAccessibleAnimation(
    element,
    [
      { transform: 'scale(1)', opacity: 0 },
      { transform: `scale(${config.scale})`, opacity: 1 },
      { transform: 'scale(1)', opacity: 1 }
    ],
    {
      duration: config.duration,
      easing: config.easing,
      fill: 'forwards'
    }
  );
};

/**
 * Verificar rendimiento en dispositivos móviles
 * Principio: Pruebas en distintos dispositivos
 */
export const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
};

/**
 * Ajustar animación según dispositivo
 * Principio: Pruebas en distintos dispositivos
 */
export const createDeviceOptimizedAnimation = (element, keyframes, options) => {
  if (isMobileDevice()) {
    // Reducir duración y complejidad en móviles
    return createAccessibleAnimation(
      element,
      keyframes,
      {
        ...options,
        duration: options.duration * 0.7, // 30% más rápido en móviles
      }
    );
  }
  
  return createAccessibleAnimation(element, keyframes, options);
};

