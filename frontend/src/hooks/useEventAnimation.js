import { useEffect, useRef, useState, useCallback } from 'react';
import { 
  createEventBasedAnimation, 
  createAccessibleAnimation,
  createLogoAnimation,
  createGuidingAnimation,
  createConfirmationAnimation,
  createHighlightAnimation
} from '../utils/animationPrinciples';

/**
 * Hook para animaciones basadas en eventos
 * Basado en: https://www.justinmind.com/es/diseno-web/animaciones
 * 
 * Principio: Animaciones basadas en eventos con JavaScript
 */
export const useEventAnimation = (eventType = 'scroll', options = {}) => {
  const elementRef = useRef(null);
  const animationRef = useRef(null);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const handleEvent = (e) => {
      if (animationRef.current) {
        animationRef.current.cancel();
      }

      animationRef.current = createEventBasedAnimation(element, eventType);
      setIsAnimating(true);

      if (animationRef.current) {
        animationRef.current.onfinish = () => {
          setIsAnimating(false);
        };
      }
    };

    // Agregar listener según el tipo de evento
    switch (eventType) {
      case 'scroll':
        window.addEventListener('scroll', handleEvent, { passive: true });
        break;
      case 'click':
        element.addEventListener('click', handleEvent);
        break;
      case 'hover':
        element.addEventListener('mouseenter', handleEvent);
        break;
      default:
        break;
    }

    return () => {
      // Limpiar listeners
      switch (eventType) {
        case 'scroll':
          window.removeEventListener('scroll', handleEvent);
          break;
        case 'click':
          element.removeEventListener('click', handleEvent);
          break;
        case 'hover':
          element.removeEventListener('mouseenter', handleEvent);
          break;
        default:
          break;
      }
      
      if (animationRef.current) {
        animationRef.current.cancel();
      }
    };
  }, [eventType]);

  return { elementRef, isAnimating };
};

/**
 * Hook para animaciones de logotipos e iconos
 * Principio: Logotipos, iconos e ilustraciones
 */
export const useLogoAnimation = (type = 'subtle', trigger = 'mount') => {
  const elementRef = useRef(null);
  const animationRef = useRef(null);
  const hasAnimatedRef = useRef(false);
  const typeRef = useRef(type);
  const triggerRef = useRef(trigger);

  // Actualizar refs cuando cambian los parámetros
  typeRef.current = type;
  triggerRef.current = trigger;

  useEffect(() => {
    // Solo ejecutar la animación una vez
    if (hasAnimatedRef.current || triggerRef.current !== 'mount') return;
    
    if (elementRef.current) {
      hasAnimatedRef.current = true;
      animationRef.current = createLogoAnimation(elementRef.current, typeRef.current);
    }

    return () => {
      if (animationRef.current) {
        animationRef.current.cancel();
      }
    };
  }, []); // Solo ejecutar una vez al montar

  const startAnimation = useCallback(() => {
    if (elementRef.current) {
      if (animationRef.current) {
        animationRef.current.cancel();
      }
      animationRef.current = createLogoAnimation(elementRef.current, typeRef.current);
    }
  }, []);

  return { elementRef, startAnimation };
};

/**
 * Hook para animaciones con propósito (guía, confirmación, resaltado)
 * Principio: Animaciones con propósito
 */
export const usePurposefulAnimation = (purpose = 'guide') => {
  const elementRef = useRef(null);
  const animationRef = useRef(null);

  const triggerAnimation = (customPurpose = null) => {
    if (!elementRef.current) return;

    const animationType = customPurpose || purpose;

    if (animationRef.current) {
      animationRef.current.cancel();
    }

    switch (animationType) {
      case 'guide':
        animationRef.current = createGuidingAnimation(elementRef.current);
        break;
      case 'confirm':
        animationRef.current = createConfirmationAnimation(elementRef.current);
        break;
      case 'highlight':
        animationRef.current = createHighlightAnimation(elementRef.current);
        break;
      default:
        break;
    }
  };

  return { elementRef, triggerAnimation };
};

