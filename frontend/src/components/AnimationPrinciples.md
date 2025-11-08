# Principios de Animación Web - Justinmind

Basado en: https://www.justinmind.com/es/diseno-web/animaciones

## Principios Fundamentales

### 1. Animaciones con Propósito ✅
Las animaciones siempre deben tener un propósito:
- **Guiar a los usuarios**: Mostrar dónde hacer clic, confirmar acciones
- **Proporcionar información**: Indicadores de carga, estados de formulario
- **Resaltar acciones importantes**: Botones CTA, elementos clave

**Ejemplos implementados:**
- `createGuidingAnimation()` - Guía al usuario
- `createConfirmationAnimation()` - Confirma acciones
- `createHighlightAnimation()` - Resalta elementos importantes

### 2. Claridad y Sencillez ✅
Las animaciones funcionan mejor cuando son sencillas:
- Evitar efectos llamativos que distraen
- Mantener las cosas limpias y claras
- Enfocar al usuario en el contenido, no en los efectos

**Ejemplos implementados:**
- `createSimpleFadeIn()` - Fade in simple
- `createSimpleSlideIn()` - Slide in simple

### 3. Calendario y Flexibilización (Timing y Easing) ✅
El ritmo de una animación es crucial:
- **Timing estándar**: `ANIMATION_TIMING` (FAST, NORMAL, SLOW, VERY_SLOW)
- **Easing estándar**: `ANIMATION_EASING` (EASE_IN, EASE_OUT, EASE_IN_OUT, BOUNCE, SMOOTH)
- Funciones de relajación que imitan el movimiento del mundo real

**Implementado:**
```javascript
export const ANIMATION_TIMING = {
  FAST: 200,
  NORMAL: 400,
  SLOW: 600,
  VERY_SLOW: 1000,
};

export const ANIMATION_EASING = {
  EASE_IN: 'cubic-bezier(0.4, 0, 1, 1)',
  EASE_OUT: 'cubic-bezier(0, 0, 0.2, 1)',
  EASE_IN_OUT: 'cubic-bezier(0.4, 0, 0.2, 1)',
  BOUNCE: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  SMOOTH: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
};
```

### 4. Coherencia ✅
Las animaciones deben parecer una parte natural del sitio:
- Usar el mismo estilo de animación en todo el sitio
- Mantener coherencia en transiciones, interacciones e indicadores
- Crear una experiencia conectada e intencionada

**Implementado:**
- Constantes de timing y easing para mantener coherencia
- Funciones reutilizables para animaciones comunes

### 5. Accesibilidad ✅
Diseñar animaciones teniendo en cuenta la accesibilidad:
- Respetar `prefers-reduced-motion`
- Ofrecer opciones para reducir o desactivar animaciones
- Garantizar que el sitio sea utilizable para todos

**Implementado:**
- `prefersReducedMotion()` - Detecta preferencias de accesibilidad
- `createAccessibleAnimation()` - Crea animaciones adaptativas

## Buenas Prácticas

### 1. Sutileza y Moderación ✅
- Las animaciones deben integrarse naturalmente
- Una animación sencilla y discreta suele ser más eficaz
- Evitar animaciones demasiado llamativas

### 2. Jerarquía de Animación ✅
No todas las animaciones deben tener la misma importancia:
- **PRIMARY**: Animaciones más importantes (duración más larga, escala mayor)
- **SECONDARY**: Animaciones secundarias (duración normal)
- **TERTIARY**: Animaciones terciarias (duración corta)

**Implementado:**
- `ANIMATION_HIERARCHY` - Define niveles de importancia
- `createHierarchicalAnimation()` - Crea animaciones con jerarquía

### 3. Pruebas en Distintos Dispositivos ✅
Comprobar que las animaciones funcionan bien en:
- Ordenadores de sobremesa
- Dispositivos móviles
- Tabletas

**Implementado:**
- `isMobileDevice()` - Detecta dispositivos móviles
- `createDeviceOptimizedAnimation()` - Optimiza para móviles

## Tipos de Animaciones

### 1. Animaciones Basadas en Eventos con JavaScript ✅
Animaciones que reaccionan a acciones del usuario:
- Scroll
- Click
- Hover

**Implementado:**
- `useEventAnimation()` - Hook para animaciones basadas en eventos
- `createEventBasedAnimation()` - Crea animaciones según tipo de evento

### 2. Logotipos, Iconos e Ilustraciones ✅
Animaciones sutiles para elementos visuales:
- Logotipos animados añaden personalidad
- Iconos animados hacen interacciones más intuitivas
- Ilustraciones animadas captan atención

**Implementado:**
- `useLogoAnimation()` - Hook para animaciones de logos
- `createLogoAnimation()` - Crea animaciones para logos (subtle, pulse, rotate)

## Ejemplos de Uso

### Animación con Propósito
```jsx
import { usePurposefulAnimation } from '../hooks/useEventAnimation';

function MyComponent() {
  const { elementRef, triggerAnimation } = usePurposefulAnimation('guide');
  
  return (
    <div ref={elementRef} onClick={() => triggerAnimation('confirm')}>
      Click me
    </div>
  );
}
```

### Animación de Logo
```jsx
import { useLogoAnimation } from '../hooks/useEventAnimation';

function Logo() {
  const { elementRef } = useLogoAnimation('subtle', 'mount');
  
  return <div ref={elementRef}>Logo</div>;
}
```

### Animación Basada en Eventos
```jsx
import { useEventAnimation } from '../hooks/useEventAnimation';

function MyComponent() {
  const { elementRef } = useEventAnimation('scroll');
  
  return <div ref={elementRef}>Aparece al hacer scroll</div>;
}
```

