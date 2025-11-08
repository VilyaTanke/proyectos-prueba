# Componentes 3D CSS

Componentes basados en efectos CSS 3D estudiados de:
- https://aulab.es/noticia/149/10-increibles-efectos-css-3d
- CodePen 3D examples
- https://codemyui.com/3d-responsive-isometric-grid-ecommerce-layout/

## Componentes Disponibles

### 1. FlipCard
Tarjeta con efecto de volteo 3D.

**Uso:**
```jsx
import { FlipCard } from './3DEffects'

<FlipCard
  frontContent={<div>Contenido frontal</div>}
  backContent={<div>Contenido trasero</div>}
/>
```

### 2. IsometricGrid
Grid isométrico 3D para mostrar elementos.

**Uso:**
```jsx
import { IsometricGrid } from './3DEffects'

<IsometricGrid
  items={[
    { icon: '🎨', title: 'Título', description: 'Descripción' }
  ]}
  onItemClick={(item, index) => console.log(item)}
/>
```

### 3. Shading3D
Componente con sombreado 3D dinámico basado en posición del mouse.

**Uso:**
```jsx
import { Shading3D } from './3DEffects'

<Shading3D intensity={1.5}>
  <div>Contenido con sombreado 3D</div>
</Shading3D>
```

### 4. Navigation3D
Barra de navegación con efecto 3D.

**Uso:**
```jsx
import { Navigation3D } from './3DEffects'

<Navigation3D
  items={[
    { icon: '🏠', label: 'Inicio' },
    { icon: '📁', label: 'Proyectos' }
  ]}
  onItemClick={(item, index) => console.log(item)}
/>
```

### 5. Form3D
Formulario con efectos 3D en los inputs.

**Uso:**
```jsx
import { Form3D } from './3DEffects'

<Form3D
  fields={[
    { name: 'email', label: 'Email', type: 'email', required: true }
  ]}
  onSubmit={(data) => console.log(data)}
/>
```

## Utilidades 3D

### `frontend/src/utils/3DEffects.js`

Funciones utilitarias para efectos 3D:
- `create3DPerspective()` - Crear perspectiva 3D
- `apply3DTransform()` - Aplicar transformación 3D
- `createDynamic3DShadow()` - Sombra 3D dinámica
- `create3DFlip()` - Efecto de flip 3D
- `createIsometricEffect()` - Efecto isométrico
- `create3DRotation()` - Rotación 3D continua
- `createDepthLayers()` - Capas de profundidad
- `create3DParallax()` - Parallax 3D
- `create3DCard()` - Card 3D con hover
- `create3DCube()` - Cubo 3D

## Efectos Implementados

1. ✅ **3D Flip Previewer** - FlipCard component
2. ✅ **3D Shading with Box-Shadows** - Shading3D component
3. ✅ **3D Navigation Bar** - Navigation3D component
4. ✅ **Input 3D Form** - Form3D component
5. ✅ **3D Responsive Isometric Grid** - IsometricGrid component

## Próximos Efectos a Implementar

- [ ] Credit Card Payment Form 3D
- [ ] 3D E-commerce layout
- [ ] Tab Bar animation 3D
- [ ] CSS 3D Chart animation
- [ ] 3D Chess set

