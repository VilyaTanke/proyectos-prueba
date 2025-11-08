# Mejores Prácticas de Animaciones Web

Basado en: https://difuso.es/animaciones-pagina-web/

## Principios Fundamentales

### 1. Mantén la Simplicidad
- Evita sobrecargar la página con demasiadas animaciones
- Usa animaciones de manera estratégica y moderada
- El exceso de movimiento puede distraer y molestar a los usuarios

### 2. Prioriza el Rendimiento
- Utiliza técnicas optimizadas (CSS animations, Web Animations API)
- Usa `will-change` para elementos que se animarán
- Implementa `backface-visibility: hidden` para animaciones 3D
- Considera el rendimiento en dispositivos móviles

### 3. Coherencia Visual
- Establece directrices de animación consistentes
- Usa las mismas duraciones y easing en elementos similares
- Mantén un estilo uniforme a lo largo de la aplicación

### 4. Prueba y Optimiza
- Realiza pruebas de usuario
- Observa cómo interactúan los usuarios
- Ajusta según sea necesario

## Tipos de Animaciones Implementadas

### 1. Transiciones CSS
- **Uso**: Cambios sencillos (color, tamaño, opacidad)
- **Ejemplo**: Hover en botones
- **Ventaja**: Muy performante, fácil de implementar

### 2. Animaciones CSS (@keyframes)
- **Uso**: Secuencias más complejas
- **Ejemplo**: Bounce, pulse, fade in
- **Ventaja**: Declarativo, fácil de mantener

### 3. Web Animations API
- **Uso**: Animaciones con control dinámico
- **Ejemplo**: Animaciones programáticas en React
- **Ventaja**: Mayor control, mejor rendimiento que JavaScript puro

### 4. SVG Animations
- **Uso**: Gráficos vectoriales animados
- **Ejemplo**: Logos con animaciones complejas
- **Ventaja**: Escalable, perfecto para logos

## Optimizaciones Implementadas

1. **will-change**: Para elementos que se animarán frecuentemente
2. **backface-visibility**: Para animaciones 3D
3. **transform y opacity**: Propiedades más performantes
4. **prefers-reduced-motion**: Respetar preferencias de accesibilidad
5. **GPU acceleration**: Usar translate3d() en lugar de translate()

## Ejemplos de Uso

### Hook de Animación
```jsx
import { useAnimation } from '../hooks/useAnimation';

function MyComponent() {
  const { elementRef, startAnimation } = useAnimation();
  
  const handleClick = () => {
    startAnimation(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.1)' },
        { transform: 'scale(1)' }
      ],
      { duration: 500 }
    );
  };
  
  return <div ref={elementRef} onClick={handleClick}>Click me</div>;
}
```

### Animación de Entrada
```jsx
import { useEnterAnimation } from '../hooks/useEnterAnimation';

function MyComponent() {
  const elementRef = useEnterAnimation('slide', 200);
  
  return <div ref={elementRef}>Aparece con slide</div>;
}
```

