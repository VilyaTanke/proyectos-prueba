# Documentación: Animaciones CSS3

## 📚 Referencia: W3Schools CSS3 Animations

Basado en: https://www.w3schools.com/css/css3_animations.asp

## 🎯 Conceptos Básicos

### ¿Qué son las animaciones CSS3?

Las animaciones CSS3 permiten animar elementos HTML sin usar JavaScript o Flash. Las animaciones consisten en dos componentes:

1. **@keyframes**: Define los estados de la animación
2. **Propiedades de animación**: Controlan cómo se aplica la animación

## 📝 Sintaxis Básica

### @keyframes

```css
@keyframes nombreAnimacion {
  from {
    /* Estado inicial */
    propiedad: valor;
  }
  to {
    /* Estado final */
    propiedad: valor;
  }
}

/* O usando porcentajes */
@keyframes nombreAnimacion {
  0% {
    /* Estado inicial */
  }
  50% {
    /* Estado intermedio */
  }
  100% {
    /* Estado final */
  }
}
```

### Propiedades de Animación

```css
.elemento {
  animation-name: nombreAnimacion;
  animation-duration: 2s;
  animation-timing-function: ease;
  animation-delay: 1s;
  animation-iteration-count: 3;
  animation-direction: normal;
  animation-fill-mode: forwards;
  animation-play-state: running;
  
  /* Shorthand */
  animation: nombreAnimacion 2s ease 1s 3 normal forwards running;
}
```

## 🎨 Propiedades de Animación

### animation-name
Especifica el nombre de la animación @keyframes.

```css
animation-name: slideIn;
```

### animation-duration
Define cuánto tiempo dura la animación.

```css
animation-duration: 2s; /* segundos */
animation-duration: 2000ms; /* milisegundos */
```

### animation-timing-function
Controla la velocidad de la animación.

Valores:
- `ease` (por defecto)
- `linear`
- `ease-in`
- `ease-out`
- `ease-in-out`
- `cubic-bezier(n,n,n,n)`
- `steps(n, start|end)`

```css
animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
```

### animation-delay
Especifica un retraso antes de que comience la animación.

```css
animation-delay: 1s;
```

### animation-iteration-count
Define cuántas veces se ejecuta la animación.

```css
animation-iteration-count: 3;
animation-iteration-count: infinite; /* infinito */
```

### animation-direction
Especifica si la animación debe reproducirse en reversa.

Valores:
- `normal` (por defecto)
- `reverse`
- `alternate`
- `alternate-reverse`

```css
animation-direction: alternate;
```

### animation-fill-mode
Especifica el estilo del elemento cuando la animación no se está reproduciendo.

Valores:
- `none` (por defecto)
- `forwards` - Mantiene el estado final
- `backwards` - Aplica el estado inicial antes del delay
- `both` - Aplica forwards y backwards

```css
animation-fill-mode: forwards;
```

### animation-play-state
Especifica si la animación está corriendo o pausada.

```css
animation-play-state: paused;
animation-play-state: running;
```

## 💡 Ejemplos Prácticos

### 1. Fade In

```css
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.elemento {
  animation: fadeIn 1s ease-in;
}
```

### 2. Slide In

```css
@keyframes slideIn {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.elemento {
  animation: slideIn 0.5s ease-out;
}
```

### 3. Rotate

```css
@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.elemento {
  animation: rotate 2s linear infinite;
}
```

### 4. Pulse

```css
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

.elemento {
  animation: pulse 1s ease-in-out infinite;
}
```

### 5. Bounce

```css
@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-30px);
  }
  60% {
    transform: translateY(-15px);
  }
}

.elemento {
  animation: bounce 2s infinite;
}
```

### 6. Shake

```css
@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-10px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(10px);
  }
}

.elemento {
  animation: shake 0.5s;
}
```

## 🎯 Mejores Prácticas

### 1. Usar transform y opacity
Estas propiedades son optimizadas por el navegador y no causan reflow/repaint.

```css
/* ✅ Bueno */
@keyframes slide {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
}

/* ❌ Evitar */
@keyframes slide {
  from {
    left: -100px;
    visibility: hidden;
  }
}
```

### 2. will-change
Indica al navegador qué propiedades cambiarán para optimización.

```css
.elemento {
  will-change: transform, opacity;
  animation: slideIn 1s;
}
```

### 3. Preferir transform sobre position
`transform` es más eficiente que cambiar `top`, `left`, etc.

```css
/* ✅ Bueno */
transform: translateX(100px);

/* ❌ Menos eficiente */
left: 100px;
```

### 4. Usar cubic-bezier para easing natural
```css
animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
```

### 5. Respetar prefers-reduced-motion
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
```

## 🔄 Animaciones Múltiples

Puedes aplicar múltiples animaciones a un elemento:

```css
.elemento {
  animation: 
    fadeIn 1s ease-in,
    slideIn 0.5s ease-out 0.5s,
    pulse 2s ease-in-out 1s infinite;
}
```

## 🎨 Animaciones con Delay Escalonado

```css
.item:nth-child(1) { animation-delay: 0s; }
.item:nth-child(2) { animation-delay: 0.1s; }
.item:nth-child(3) { animation-delay: 0.2s; }
.item:nth-child(4) { animation-delay: 0.3s; }
```

## 📱 Responsive Animations

```css
/* Animación más rápida en móviles */
@media (max-width: 768px) {
  .elemento {
    animation-duration: 0.5s;
  }
}
```

## ⚡ Performance

### Propiedades que activan GPU
- `transform`
- `opacity`
- `filter`

### Propiedades que causan reflow
- `width`, `height`
- `padding`, `margin`
- `top`, `left`, `right`, `bottom`
- `border`

## 🎯 Casos de Uso

### Loading Spinners
```css
@keyframes spin {
  to { transform: rotate(360deg); }
}

.spinner {
  animation: spin 1s linear infinite;
}
```

### Hover Effects
```css
.button {
  transition: transform 0.3s ease;
}

.button:hover {
  animation: pulse 0.5s ease;
}
```

### Page Transitions
```css
@keyframes pageEnter {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.page {
  animation: pageEnter 0.5s ease-out;
}
```

## 📚 Recursos Adicionales

- [W3Schools CSS Animations](https://www.w3schools.com/css/css3_animations.asp)
- [MDN CSS Animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations)
- [CSS-Tricks Animations](https://css-tricks.com/almanac/properties/a/animation/)
- [Can I Use CSS Animations](https://caniuse.com/css-animation)

