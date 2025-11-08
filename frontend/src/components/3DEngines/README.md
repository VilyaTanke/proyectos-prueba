# Componentes de Motores 3D

Este directorio contiene componentes para trabajar con diferentes motores 3D en la web.

## Componentes Disponibles

### 1. SplineGallery 🎨
Galería para escenas 3D creadas con Spline.

**Características:**
- Carga de escenas Spline desde URL
- Vista previa de escenas
- Integración con Spline Runtime

**Uso:**
```jsx
import { SplineGallery } from './3DEngines'

<SplineGallery
  scenes={[
    {
      id: 'scene1',
      name: 'Mi Escena',
      description: 'Descripción',
      url: 'https://my.spline.design/...',
      thumbnail: 'url-to-image.jpg'
    }
  ]}
  onSceneSelect={(scene) => console.log(scene)}
/>
```

### 2. ThreeJSGallery 🎲
Galería para escenas 3D renderizadas con Three.js.

**Características:**
- Renderizado en tiempo real
- Múltiples tipos de geometrías (cubo, esfera, toro)
- Sistema de luces y materiales
- Animaciones suaves

**Uso:**
```jsx
import { ThreeJSGallery } from './3DEngines'

<ThreeJSGallery
  scenes={[
    {
      id: 'cube',
      name: 'Cubo 3D',
      description: 'Cubo rotando',
      type: 'cube',
      icon: '🎲'
    }
  ]}
  onSceneSelect={(scene) => console.log(scene)}
/>
```

### 3. WebGLGallery ⚡
Galería para escenas 3D renderizadas directamente con WebGL.

**Características:**
- Renderizado de bajo nivel
- Shaders personalizados
- Máximo control y rendimiento
- Geometrías básicas (triángulo, cuadrado)

**Uso:**
```jsx
import { WebGLGallery } from './3DEngines'

<WebGLGallery
  scenes={[
    {
      id: 'triangle',
      name: 'Triángulo',
      description: 'Renderizado básico',
      type: 'triangle',
      icon: '⚡'
    }
  ]}
  onSceneSelect={(scene) => console.log(scene)}
/>
```

## Documentación Completa

Ver `frontend/src/docs/3D_ENGINES.md` para documentación completa sobre:
- Comparación de tecnologías
- Cuándo usar cada una
- Ejemplos de código
- Mejores prácticas
- Recursos adicionales

