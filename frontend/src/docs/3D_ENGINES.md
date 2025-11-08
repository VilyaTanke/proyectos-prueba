# Documentación: Motores 3D para Web

## 📚 Tecnologías 3D para Web

### 1. Meshy.ai 🤖

**¿Qué es Meshy.ai?**
Meshy.ai es una plataforma de IA que permite generar modelos 3D de alta calidad desde texto o imágenes. Es ideal para crear modelos 3D rápidamente sin necesidad de experiencia en modelado 3D.

**Características:**
- Text to 3D: Genera modelos 3D desde descripciones de texto
- Image to 3D: Convierte imágenes 2D en modelos 3D
- AI Texturing: Genera texturas usando IA
- Rigging y Animación: Rigging automático para personajes
- Smart Remesh: Optimización de geometría
- Exportación múltiple: FBX, GLB, OBJ, STL, 3MF, USDZ, BLEND

**Documentación:**
- Sitio oficial: https://www.meshy.ai/
- API: https://docs.meshy.ai/
- Casos de uso: Game Development, 3D Printing, VR/AR, Product Design

**Uso en nuestra aplicación:**
```jsx
import { MeshyGallery } from './components/3DEngines'

<MeshyGallery
  models={[
    {
      id: 'model1',
      name: 'Modelo generado',
      description: 'Generado desde texto',
      url: 'https://...',
      thumbnail: 'https://...',
      type: 'text'
    }
  ]}
  onModelSelect={(model) => console.log(model)}
  apiKey="tu-api-key"
/>
```

**Ventajas:**
- ✅ Generación rápida (segundos)
- ✅ No requiere experiencia en 3D
- ✅ Calidad profesional
- ✅ Múltiples formatos de exportación
- ✅ API disponible para integración

**Desventajas:**
- ❌ Requiere API key (servicio de pago)
- ❌ Dependencia de servicio externo
- ❌ Limitaciones en personalización avanzada

**Casos de uso:**
- Game Development
- 3D Printing
- VR/AR
- Product Design
- Film Production
- Education

---

### 2. Spline 🎨

**¿Qué es Spline?**
Spline es una herramienta de diseño 3D que permite crear escenas 3D interactivas sin necesidad de código complejo. Es ideal para diseñadores que quieren crear experiencias 3D sin profundizar en programación.

**Características:**
- Editor visual intuitivo
- Exportación a web
- Interactividad sin código
- Animaciones y transiciones
- Integración con React/Next.js

**Documentación:**
- Sitio oficial: https://spline.design/
- Documentación: https://docs.spline.design/
- Ejemplos: https://spline.design/examples

**Uso en nuestra aplicación:**
```jsx
import { SplineGallery } from './components/3DEngines'

<SplineGallery
  scenes={[
    {
      id: 'scene1',
      name: 'Escena 3D',
      description: 'Descripción de la escena',
      url: 'https://my.spline.design/...',
      thumbnail: 'url-to-thumbnail.jpg'
    }
  ]}
  onSceneSelect={(scene) => console.log(scene)}
/>
```

**Ventajas:**
- ✅ Fácil de usar para diseñadores
- ✅ No requiere conocimiento de programación 3D
- ✅ Exportación directa a web
- ✅ Interactividad incorporada

**Desventajas:**
- ❌ Menos control que Three.js/WebGL
- ❌ Dependencia de servicio externo
- ❌ Limitaciones en personalización avanzada

---

### 3. Three.js 🎲

**¿Qué es Three.js?**
Three.js es una biblioteca JavaScript de alto nivel para crear gráficos 3D en el navegador usando WebGL. Es la biblioteca 3D más popular para web.

**Características:**
- API de alto nivel sobre WebGL
- Geometrías y materiales predefinidos
- Sistema de luces y cámaras
- Animaciones y físicas
- Post-procesamiento
- Soporte para VR/AR

**Documentación:**
- Sitio oficial: https://threejs.org/
- Documentación: https://threejs.org/docs/
- Ejemplos: https://threejs.org/examples/
- Tutoriales: https://threejs.org/manual/

**Uso en nuestra aplicación:**
```jsx
import { ThreeJSGallery } from './components/3DEngines'

<ThreeJSGallery
  scenes={[
    {
      id: 'cube',
      name: 'Cubo 3D',
      description: 'Cubo rotando con iluminación',
      type: 'cube',
      icon: '🎲'
    },
    {
      id: 'sphere',
      name: 'Esfera 3D',
      description: 'Esfera con materiales',
      type: 'sphere',
      icon: '🌐'
    }
  ]}
  onSceneSelect={(scene) => console.log(scene)}
/>
```

**Ejemplo básico:**
```javascript
import * as THREE from 'three'

// Crear escena
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(75, width/height, 0.1, 1000)
const renderer = new THREE.WebGLRenderer()

// Crear geometría
const geometry = new THREE.BoxGeometry(1, 1, 1)
const material = new THREE.MeshStandardMaterial({ color: 0x00d4ff })
const cube = new THREE.Mesh(geometry, material)
scene.add(cube)

// Renderizar
function animate() {
  requestAnimationFrame(animate)
  cube.rotation.x += 0.01
  cube.rotation.y += 0.01
  renderer.render(scene, camera)
}
animate()
```

**Ventajas:**
- ✅ API potente y flexible
- ✅ Gran comunidad y recursos
- ✅ Muchos ejemplos y tutoriales
- ✅ Control total sobre la escena
- ✅ Extensible con plugins

**Desventajas:**
- ❌ Curva de aprendizaje más alta
- ❌ Requiere conocimiento de programación 3D
- ❌ Más código que Spline

---

### 4. WebGL ⚡

**¿Qué es WebGL?**
WebGL (Web Graphics Library) es una API de bajo nivel para renderizado 3D en el navegador. Es la base sobre la que se construyen bibliotecas como Three.js.

**Características:**
- API de bajo nivel
- Control total sobre el pipeline de renderizado
- Máximo rendimiento
- Acceso directo a GPU
- Shaders personalizados

**Documentación:**
- MDN WebGL: https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API
- WebGL Fundamentals: https://webglfundamentals.org/
- WebGL2: https://webgl2fundamentals.org/

**Uso en nuestra aplicación:**
```jsx
import { WebGLGallery } from './components/3DEngines'

<WebGLGallery
  scenes={[
    {
      id: 'triangle',
      name: 'Triángulo WebGL',
      description: 'Renderizado básico con shaders',
      type: 'triangle',
      icon: '⚡'
    }
  ]}
  onSceneSelect={(scene) => console.log(scene)}
/>
```

**Ejemplo básico:**
```javascript
// Obtener contexto WebGL
const canvas = document.getElementById('canvas')
const gl = canvas.getContext('webgl')

// Crear shaders
const vertexShader = `
  attribute vec4 a_position;
  void main() {
    gl_Position = a_position;
  }
`

const fragmentShader = `
  precision mediump float;
  void main() {
    gl_FragColor = vec4(0, 0.83, 1, 1);
  }
`

// Compilar shaders y crear programa
// ... código de compilación ...

// Crear buffers y dibujar
gl.drawArrays(gl.TRIANGLES, 0, 3)
```

**Ventajas:**
- ✅ Máximo control y rendimiento
- ✅ Sin dependencias externas
- ✅ Tamaño de bundle mínimo
- ✅ Ideal para aplicaciones especializadas

**Desventajas:**
- ❌ Curva de aprendizaje muy alta
- ❌ Requiere conocimiento profundo de gráficos 3D
- ❌ Más código y complejidad
- ❌ Manejo manual de shaders

---

## 🔄 Comparación de Tecnologías

| Característica | Meshy.ai | Spline | Three.js | WebGL |
|---------------|----------|--------|----------|-------|
| **Facilidad de uso** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐ |
| **Control** | ⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Rendimiento** | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Curva de aprendizaje** | Muy baja | Baja | Media | Alta |
| **Generación IA** | ✅ | ❌ | ❌ | ❌ |
| **Comunidad** | Creciente | Pequeña | Muy grande | Grande |
| **Documentación** | Buena | Buena | Excelente | Excelente |
| **Ideal para** | Creadores rápidos | Diseñadores | Desarrolladores | Expertos |

---

## 🎯 Cuándo Usar Cada Tecnología

### Usa Meshy.ai cuando:
- Necesitas generar modelos 3D rápidamente desde texto o imágenes
- No tienes experiencia en modelado 3D
- Quieres modelos de calidad profesional sin modelar manualmente
- Necesitas múltiples variaciones de un modelo
- Estás desarrollando juegos y necesitas assets rápidamente

### Usa Spline cuando:
- Eres diseñador sin experiencia en programación 3D
- Necesitas crear escenas 3D rápidamente
- Quieres interactividad sin código
- El proyecto es principalmente visual

### Usa Three.js cuando:
- Necesitas control sobre la escena 3D
- Quieres crear experiencias 3D complejas
- Tienes experiencia en JavaScript
- Necesitas integración con otras librerías

### Usa WebGL cuando:
- Necesitas máximo rendimiento
- Quieres control total sobre el pipeline
- Tienes experiencia en gráficos 3D
- Estás creando una aplicación especializada

---

## 📦 Instalación

### Spline
```bash
npm install @splinetool/runtime
```

### Three.js
```bash
npm install three
```

### WebGL
No requiere instalación - API nativa del navegador

---

## 🔗 Recursos Adicionales

### Meshy.ai
- [Meshy.ai Official](https://www.meshy.ai/)
- [Meshy.ai API Docs](https://docs.meshy.ai/)
- [Meshy.ai Showcase](https://www.meshy.ai/showcase)
- [Meshy.ai Discord](https://discord.gg/meshy)

### Spline
- [Spline Design](https://spline.design/)
- [Spline Docs](https://docs.spline.design/)
- [Spline Examples](https://spline.design/examples)

### Three.js
- [Three.js Official](https://threejs.org/)
- [Three.js Journey](https://threejs-journey.com/) - Curso completo
- [Three.js Examples](https://threejs.org/examples/)

### WebGL
- [WebGL Fundamentals](https://webglfundamentals.org/)
- [WebGL2 Fundamentals](https://webgl2fundamentals.org/)
- [MDN WebGL Tutorial](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/Tutorial)

---

## 💡 Mejores Prácticas

### Rendimiento
- Usa `requestAnimationFrame` para animaciones
- Optimiza geometrías y texturas
- Implementa frustum culling
- Usa instancing para objetos repetidos

### Accesibilidad
- Proporciona alternativas para usuarios sin WebGL
- Detecta soporte de WebGL antes de renderizar
- Ofrece controles de usuario para animaciones

### Compatibilidad
- Verifica soporte de WebGL antes de usar
- Proporciona fallbacks para navegadores antiguos
- Prueba en diferentes dispositivos y navegadores

---

## 🚀 Próximos Pasos

1. Implementar más ejemplos de cada tecnología
2. Crear sistema de templates para escenas 3D
3. Integrar con el sistema de exportación
4. Agregar controles de usuario para escenas 3D
5. Implementar sistema de assets 3D

