import { useEffect, useRef, useState, useCallback } from 'react';
import { 
  createWebAnimation, 
  optimizeForAnimation,
  shouldUseReducedMotion 
} from '../utils/animations';

/**
 * Hook personalizado para manejar animaciones en React
 * Basado en mejores prácticas de animaciones web
 */
export const useAnimation = (animationType, options = {}) => {
  const elementRef = useRef(null);
  const animationRef = useRef(null);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    return () => {
      // Limpiar animación al desmontar
      if (animationRef.current) {
        animationRef.current.cancel();
      }
    };
  }, []);

  const startAnimation = useCallback((customKeyframes, customOptions) => {
    if (!elementRef.current) return;

    // Optimizar para animación
    optimizeForAnimation(elementRef.current);

    const keyframes = customKeyframes || options.keyframes;
    const animOptions = { ...options, ...customOptions };

    // Cancelar animación anterior si existe
    if (animationRef.current) {
      animationRef.current.cancel();
    }

    // Crear nueva animación
    animationRef.current = createWebAnimation(
      elementRef.current,
      keyframes,
      animOptions
    );

    setIsAnimating(true);

    // Manejar eventos de la animación
    if (animationRef.current) {
      animationRef.current.onfinish = () => {
        setIsAnimating(false);
      };
    }

    return animationRef.current;
  }, [options]);

  const stopAnimation = () => {
    if (animationRef.current) {
      animationRef.current.cancel();
      setIsAnimating(false);
    }
  };

  const pauseAnimation = () => {
    if (animationRef.current) {
      animationRef.current.pause();
    }
  };

  const resumeAnimation = () => {
    if (animationRef.current) {
      animationRef.current.play();
    }
  };

  return {
    elementRef,
    startAnimation,
    stopAnimation,
    pauseAnimation,
    resumeAnimation,
    isAnimating
  };
};

/**
 * Hook para animaciones de entrada (fade in, slide in, etc.)
 */
export const useEnterAnimation = (type = 'fade', delay = 0) => {
  const elementRef = useRef(null);
  const animationRef = useRef(null);
  const hasAnimatedRef = useRef(false);
  const typeRef = useRef(type);
  const delayRef = useRef(delay);

  // Actualizar refs cuando cambian los parámetros
  typeRef.current = type;
  delayRef.current = delay;

  useEffect(() => {
    // Solo ejecutar la animación una vez
    if (hasAnimatedRef.current || !elementRef.current) return;
    
    const timer = setTimeout(() => {
      if (!elementRef.current || hasAnimatedRef.current) return;
      
      hasAnimatedRef.current = true;
      
      // Optimizar para animación
      optimizeForAnimation(elementRef.current);

      let keyframes, options;
      
      switch (typeRef.current) {
        case 'fade':
          keyframes = [{ opacity: 0 }, { opacity: 1 }];
          options = { duration: 500, easing: 'ease-in' };
          break;
        case 'slide':
          keyframes = [
            { transform: 'translateY(20px)', opacity: 0 },
            { transform: 'translateY(0)', opacity: 1 }
          ];
          options = { duration: 600, easing: 'ease-out' };
          break;
        case 'scale':
          keyframes = [
            { transform: 'scale(0.8)', opacity: 0 },
            { transform: 'scale(1)', opacity: 1 }
          ];
          options = { duration: 500, easing: 'ease-out' };
          break;
        default:
          keyframes = [{ opacity: 0 }, { opacity: 1 }];
          options = { duration: 500 };
      }

      animationRef.current = createWebAnimation(
        elementRef.current,
        keyframes,
        options
      );
    }, delayRef.current);

    return () => {
      clearTimeout(timer);
      if (animationRef.current) {
        animationRef.current.cancel();
      }
    };
  }, []); // Solo ejecutar una vez al montar

  return elementRef;
};

