/**
 * Biblioteca completa de animaciones para logos
 * Todas las animaciones están optimizadas y probadas
 */

import { createKeyframes } from './animationManager'

/**
 * CATEGORÍA: ENTRADA (Entrance Animations)
 * Animaciones que se ejecutan cuando el logo aparece
 */
export const entranceAnimations = {
  fadeIn: {
    name: 'Fade In',
    category: 'entrance',
    icon: '✨',
    keyframes: createKeyframes([
      { opacity: 0 },
      { opacity: 1 }
    ]),
    duration: 800,
    easing: 'ease-in'
  },

  slideInFromTop: {
    name: 'Slide In From Top',
    category: 'entrance',
    icon: '⬇️',
    keyframes: createKeyframes([
      { opacity: 0, translateY: -100 },
      { opacity: 1, translateY: 0 }
    ]),
    duration: 1000,
    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  },

  slideInFromBottom: {
    name: 'Slide In From Bottom',
    category: 'entrance',
    icon: '⬆️',
    keyframes: createKeyframes([
      { opacity: 0, translateY: 100 },
      { opacity: 1, translateY: 0 }
    ]),
    duration: 1000,
    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  },

  slideInFromLeft: {
    name: 'Slide In From Left',
    category: 'entrance',
    icon: '➡️',
    keyframes: createKeyframes([
      { opacity: 0, translateX: -100 },
      { opacity: 1, translateX: 0 }
    ]),
    duration: 1000,
    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  },

  slideInFromRight: {
    name: 'Slide In From Right',
    category: 'entrance',
    icon: '⬅️',
    keyframes: createKeyframes([
      { opacity: 0, translateX: 100 },
      { opacity: 1, translateX: 0 }
    ]),
    duration: 1000,
    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  },

  scaleIn: {
    name: 'Scale In',
    category: 'entrance',
    icon: '🔍',
    keyframes: createKeyframes([
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1 }
    ]),
    duration: 600,
    easing: 'ease-out'
  },

  zoomIn: {
    name: 'Zoom In',
    category: 'entrance',
    icon: '🔎',
    keyframes: createKeyframes([
      { scale: 0.3, opacity: 0 },
      { scale: 1.1, opacity: 0.8 },
      { scale: 1, opacity: 1 }
    ]),
    duration: 800,
    easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
  },

  rotateIn: {
    name: 'Rotate In',
    category: 'entrance',
    icon: '🌀',
    keyframes: createKeyframes([
      { rotate: -180, scale: 0, opacity: 0 },
      { rotate: 0, scale: 1, opacity: 1 }
    ]),
    duration: 1000,
    easing: 'ease-out'
  },

  bounceIn: {
    name: 'Bounce In',
    category: 'entrance',
    icon: '⚡',
    keyframes: createKeyframes([
      { scale: 0.3, opacity: 0 },
      { scale: 1.1, opacity: 0.8 },
      { scale: 0.9, opacity: 1 },
      { scale: 1.05, opacity: 1 },
      { scale: 1, opacity: 1 }
    ]),
    duration: 1200,
    easing: 'cubic-bezier(0.68, -0.55, 0.27, 1.55)'
  },

  flipIn: {
    name: 'Flip In',
    category: 'entrance',
    icon: '🔄',
    keyframes: createKeyframes([
      { rotate: -90, opacity: 0 },
      { rotate: 0, opacity: 1 }
    ]),
    duration: 800,
    easing: 'ease-out'
  }
}

/**
 * CATEGORÍA: EFECTO (Effect Animations)
 * Animaciones continuas que se ejecutan mientras el logo está visible
 */
export const effectAnimations = {
  pulse: {
    name: 'Pulse',
    category: 'effect',
    icon: '💓',
    keyframes: createKeyframes([
      { scale: 1 },
      { scale: 1.1 },
      { scale: 1 }
    ]),
    duration: 2000,
    easing: 'ease-in-out',
    iterations: Infinity
  },

  heartbeat: {
    name: 'Heartbeat',
    category: 'effect',
    icon: '❤️',
    keyframes: createKeyframes([
      { scale: 1 },
      { scale: 1.2 },
      { scale: 1 },
      { scale: 1.15 },
      { scale: 1 }
    ]),
    duration: 1500,
    easing: 'ease-in-out',
    iterations: Infinity
  },

  rotate: {
    name: 'Rotate',
    category: 'effect',
    icon: '🔄',
    keyframes: createKeyframes([
      { rotate: 0 },
      { rotate: 360 }
    ]),
    duration: 3000,
    easing: 'linear',
    iterations: Infinity
  },

  swing: {
    name: 'Swing',
    category: 'effect',
    icon: '🎯',
    keyframes: createKeyframes([
      { rotate: -15 },
      { rotate: 15 },
      { rotate: -15 },
      { rotate: 15 },
      { rotate: 0 }
    ]),
    duration: 2000,
    easing: 'ease-in-out',
    iterations: Infinity
  },

  shake: {
    name: 'Shake',
    category: 'effect',
    icon: '📳',
    keyframes: createKeyframes([
      { translateX: 0 },
      { translateX: -10 },
      { translateX: 10 },
      { translateX: -10 },
      { translateX: 10 },
      { translateX: 0 }
    ]),
    duration: 500,
    easing: 'ease-in-out',
    iterations: Infinity
  },

  glow: {
    name: 'Glow',
    category: 'effect',
    icon: '✨',
    keyframes: [
      { filter: 'drop-shadow(0 0 5px rgba(255, 255, 255, 0.5))', opacity: 1 },
      { filter: 'drop-shadow(0 0 20px rgba(255, 255, 255, 1))', opacity: 1 },
      { filter: 'drop-shadow(0 0 5px rgba(255, 255, 255, 0.5))', opacity: 1 }
    ],
    duration: 2000,
    easing: 'ease-in-out',
    iterations: Infinity
  },

  wave: {
    name: 'Wave',
    category: 'effect',
    icon: '🌊',
    keyframes: createKeyframes([
      { translateY: 0, rotate: 0 },
      { translateY: -10, rotate: 5 },
      { translateY: 0, rotate: 0 },
      { translateY: 10, rotate: -5 },
      { translateY: 0, rotate: 0 }
    ]),
    duration: 2000,
    easing: 'ease-in-out',
    iterations: Infinity
  }
}

/**
 * CATEGORÍA: 3D (3D Animations)
 * Animaciones con efectos 3D
 */
export const threeDAnimations = {
  flip3D: {
    name: '3D Flip',
    category: '3d',
    icon: '🔄',
    keyframes: [
      { transform: 'perspective(1000px) rotateY(0deg)', opacity: 1 },
      { transform: 'perspective(1000px) rotateY(90deg)', opacity: 0.5 },
      { transform: 'perspective(1000px) rotateY(180deg)', opacity: 0.5 },
      { transform: 'perspective(1000px) rotateY(270deg)', opacity: 0.5 },
      { transform: 'perspective(1000px) rotateY(360deg)', opacity: 1 }
    ],
    duration: 2000,
    easing: 'ease-in-out',
    iterations: 1
  },

  rotate3D: {
    name: '3D Rotate',
    category: '3d',
    icon: '🌐',
    keyframes: [
      { transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)', opacity: 1 },
      { transform: 'perspective(1000px) rotateX(360deg) rotateY(360deg)', opacity: 1 }
    ],
    duration: 4000,
    easing: 'linear',
    iterations: Infinity
  },

  tilt3D: {
    name: '3D Tilt',
    category: '3d',
    icon: '📐',
    keyframes: [
      { transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)', opacity: 1 },
      { transform: 'perspective(1000px) rotateX(15deg) rotateY(15deg)', opacity: 1 },
      { transform: 'perspective(1000px) rotateX(-15deg) rotateY(-15deg)', opacity: 1 },
      { transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)', opacity: 1 }
    ],
    duration: 3000,
    easing: 'ease-in-out',
    iterations: Infinity
  },

  extrusion3d: {
    name: '3D Extrusion',
    category: '3d',
    icon: '🎯',
    keyframes: [
      { transform: 'perspective(2000px) translateZ(0px) scale(0.8)', opacity: 0 },
      { transform: 'perspective(2000px) translateZ(100px) scale(1.1)', opacity: 0.8 },
      { transform: 'perspective(2000px) translateZ(0px) scale(1)', opacity: 1 }
    ],
    duration: 2000,
    easing: 'cubic-bezier(0.68, -0.55, 0.27, 1.55)',
    iterations: 1
  }
}

/**
 * CATEGORÍA: PREMIUM (Premium Animations)
 * Animaciones avanzadas con efectos complejos
 */
export const premiumAnimations = {
  videobolt: {
    name: 'VideoBolt Premium',
    category: 'premium',
    icon: '⭐',
    keyframes: [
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
        transform: 'scale(1.05) rotateY(360deg) rotateX(0deg) translateZ(10px)', 
        opacity: 1,
        filter: 'brightness(1.2) blur(0px) drop-shadow(0 0 25px rgba(255, 215, 0, 0.7)) saturate(110%)'
      },
      { 
        transform: 'scale(1) rotateY(360deg) rotateX(0deg) translateZ(0px)', 
        opacity: 1,
        filter: 'brightness(1) blur(0px) drop-shadow(0 0 20px rgba(255, 215, 0, 0.6)) saturate(100%)'
      }
    ],
    duration: 3000,
    easing: 'cubic-bezier(0.68, -0.55, 0.27, 1.55)',
    iterations: 1
  },

  videobolt2: {
    name: 'VideoBolt Pro',
    category: 'premium',
    icon: '💎',
    keyframes: [
      { 
        transform: 'scale(0.5) rotateY(0deg) rotateX(0deg) translateZ(-200px)', 
        opacity: 0,
        filter: 'brightness(0) blur(30px) drop-shadow(0 0 0px rgba(0, 212, 255, 0)) saturate(0%)'
      },
      { 
        transform: 'scale(1.2) rotateY(180deg) rotateX(30deg) translateZ(100px)', 
        opacity: 0.8,
        filter: 'brightness(2) blur(15px) drop-shadow(0 0 50px rgba(0, 212, 255, 1)) saturate(180%)'
      },
      { 
        transform: 'scale(0.9) rotateY(300deg) rotateX(-15deg) translateZ(-50px)', 
        opacity: 0.98,
        filter: 'brightness(1.5) blur(5px) drop-shadow(0 0 35px rgba(0, 212, 255, 0.9)) saturate(130%)'
      },
      { 
        transform: 'scale(1.0) rotateY(360deg) rotateX(0deg) translateZ(0px)', 
        opacity: 1,
        filter: 'brightness(1) blur(0px) drop-shadow(0 0 20px rgba(0, 212, 255, 0.7)) saturate(100%)'
      }
    ],
    duration: 3500,
    easing: 'cubic-bezier(0.68, -0.55, 0.27, 1.55)',
    iterations: 1
  },

  reveal: {
    name: 'Reveal',
    category: 'premium',
    icon: '✨',
    keyframes: [
      { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
      { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
    ],
    duration: 1500,
    easing: 'ease-in-out',
    iterations: 1
  }
}

/**
 * CATEGORÍA: DELINEADO (Outline Animations)
 * Animaciones especiales para delineado de logos
 */
export const outlineAnimations = {
  outline: {
    name: 'Outline',
    category: 'outline',
    icon: '📐',
    // Esta animación requiere procesamiento especial de SVG
    // Se maneja en AnimatedLogoWithClassic
    keyframes: [],
    duration: 3000,
    easing: 'ease-in-out',
    iterations: 1,
    requiresSVG: true
  }
}

/**
 * Todas las animaciones organizadas por categoría
 */
export const allAnimations = {
  ...entranceAnimations,
  ...effectAnimations,
  ...threeDAnimations,
  ...premiumAnimations,
  ...outlineAnimations
}

/**
 * Obtener animación por ID
 */
export const getAnimation = (id) => {
  return allAnimations[id] || null
}

/**
 * Obtener todas las animaciones de una categoría
 */
export const getAnimationsByCategory = (category) => {
  return Object.entries(allAnimations)
    .filter(([_, anim]) => anim.category === category)
    .map(([id, anim]) => ({ id, ...anim }))
}

/**
 * Obtener todas las categorías disponibles
 */
export const getCategories = () => {
  const categories = new Set()
  Object.values(allAnimations).forEach(anim => {
    categories.add(anim.category)
  })
  return Array.from(categories)
}


