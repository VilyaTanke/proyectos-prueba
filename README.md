# Logo Animation Studio - Web App Profesional

Aplicación web profesional para creación y animación de logos, construida con **React.js** (Vite) y **Django REST Framework**.

## 🚀 Características

- ✅ **Frontend React** con Vite para desarrollo rápido
- ✅ **Backend Django** con Django REST Framework
- ✅ **Procesamiento de imágenes** avanzado
- ✅ **Vectorización de imágenes** a SVG
- ✅ **Generación de logos** desde texto
- ✅ **Sistema de proyectos** con base de datos
- ✅ **Plantillas de animación** configurables
- ✅ **APIs RESTful** completas
- ✅ **Interfaz moderna** y responsive
- ✅ **Mejores prácticas de animación** basadas en [Difuso](https://difuso.es/animaciones-pagina-web/) y [Justinmind](https://www.justinmind.com/es/diseno-web/animaciones)
- ✅ **Principios de animación web**: Propósito, Claridad, Coherencia, Accesibilidad
- ✅ **Web Animations API** para animaciones modernas y performantes
- ✅ **Hooks personalizados** para animaciones en React
- ✅ **Motores 3D**: Spline, Three.js y WebGL
- ✅ **Galerías 3D** para cada motor con ejemplos interactivos
- ✅ **Efectos CSS 3D** basados en [Aulab](https://aulab.es/noticia/149/10-increibles-efectos-css-3d)

## 📁 Estructura del Proyecto

```
proyecto/
├── frontend/              # Aplicación React con Vite
│   ├── src/
│   │   ├── components/   # Componentes React
│   │   ├── services/     # Servicios de API
│   │   ├── utils/       # Utilidades
│   │   ├── App.jsx      # Componente principal
│   │   └── main.jsx     # Punto de entrada
│   ├── package.json
│   └── vite.config.js
├── backend/              # API Django REST Framework
│   ├── logo_studio/     # Configuración Django
│   ├── api/             # Aplicación API
│   │   ├── models.py    # Modelos de base de datos
│   │   ├── views.py     # Vistas/APIs
│   │   ├── services.py  # Servicios de procesamiento
│   │   └── urls.py      # URLs de API
│   ├── manage.py
│   └── requirements.txt
└── README.md
```

## 🛠️ Instalación

### Prerrequisitos

- Python 3.9+
- Node.js 18+
- npm o yarn

### Backend (Django)

1. **Crear entorno virtual:**
```bash
cd backend
python -m venv venv
```

2. **Activar entorno virtual:**
   - Windows: `venv\Scripts\activate`
   - Linux/Mac: `source venv/bin/activate`

3. **Instalar dependencias:**
```bash
pip install -r requirements.txt
```

4. **Ejecutar migraciones:**
```bash
python manage.py migrate
```

5. **Crear superusuario (opcional):**
```bash
python manage.py createsuperuser
```

6. **Iniciar servidor:**
```bash
python manage.py runserver
```

El backend estará disponible en `http://localhost:8000`

### Frontend (React)

1. **Instalar dependencias:**
```bash
cd frontend
npm install
```

2. **Iniciar servidor de desarrollo:**
```bash
npm run dev
```

El frontend estará disponible en `http://localhost:5173` (puerto por defecto de Vite)

## 📚 Uso

### Desarrollo

1. **Iniciar backend:**
```bash
cd backend
venv\Scripts\activate  # Windows
python manage.py runserver
```

2. **Iniciar frontend (en otra terminal):**
```bash
cd frontend
npm run dev
```

3. **Acceder a la aplicación:**
   - Frontend: `http://localhost:5173` (Vite)
   - Backend API: `http://localhost:8000/api/`
   - Admin Django: `http://localhost:8000/admin/`

### Producción

1. **Construir frontend:**
```bash
cd frontend
npm run build
```

2. **Configurar Django para servir archivos estáticos:**
```bash
cd backend
python manage.py collectstatic
```

## 🔌 APIs Disponibles

### Proyectos
- `GET /api/projects/` - Listar proyectos
- `POST /api/projects/` - Crear proyecto
- `GET /api/projects/{id}/` - Obtener proyecto
- `PUT /api/projects/{id}/` - Actualizar proyecto
- `DELETE /api/projects/{id}/` - Eliminar proyecto

### Animaciones
- `GET /api/animations/` - Listar plantillas de animación

### Procesamiento
- `POST /api/vectorize/` - Vectorizar imagen
- `POST /api/process-image/` - Procesar imagen (filtros)
- `POST /api/generate-text-logo/` - Generar logo desde texto

## 🎨 Componentes React

### Componentes Principales
- **Header**: Barra de herramientas superior
- **MainLayout**: Layout principal con sidebar y contenido
- **AnimationGallery**: Galería de animaciones
- **LogoDisplay**: Visualizador de logo
- **PropertiesPanel**: Panel de propiedades de animación

### Componentes 3D
- **FlipCard**: Tarjeta con efecto 3D flip
- **IsometricGrid**: Grid isométrico 3D
- **Shading3D**: Componente con sombreado 3D dinámico
- **Navigation3D**: Barra de navegación 3D
- **Form3D**: Formulario con efectos 3D

### Motores 3D
- **MeshyGallery**: Galería para modelos 3D generados con IA (Meshy.ai)
- **SplineGallery**: Galería para escenas Spline
- **ThreeJSGallery**: Galería para escenas Three.js
- **WebGLGallery**: Galería para escenas WebGL
- **Engines3DView**: Vista principal para motores 3D

## 🔧 Tecnologías

### Frontend
- React 18
- Vite 5
- Axios
- Anime.js

### Backend
- Django 4.2
- Django REST Framework
- Pillow
- OpenCV
- scikit-image
- NumPy

### Motores 3D
- Meshy.ai (API REST)
- Three.js 0.158.0
- Spline Runtime 1.0.0
- WebGL (API nativa del navegador)

## 📝 Próximos Pasos

- [x] Migrar lógica de animaciones a React
- [x] Implementar servicios de API en frontend
- [x] Aplicar mejores prácticas de animación web
- [ ] Agregar autenticación de usuarios
- [ ] Implementar exportación de videos/GIFs
- [ ] Agregar sistema de guardado de proyectos
- [ ] Implementar procesamiento asíncrono con Celery
- [ ] Agregar tests unitarios

## 🎨 Principios de Animación Implementados

Basado en las mejores prácticas de [Difuso](https://difuso.es/animaciones-pagina-web/) y [Justinmind](https://www.justinmind.com/es/diseno-web/animaciones):

### 1. Animaciones con Propósito
- Guiar a los usuarios
- Confirmar acciones
- Resaltar elementos importantes

### 2. Claridad y Sencillez
- Animaciones simples y claras
- Evitar efectos llamativos que distraen
- Enfocar al usuario en el contenido

### 3. Calendario y Flexibilización
- Timing estándar (FAST, NORMAL, SLOW, VERY_SLOW)
- Easing estándar (EASE_IN, EASE_OUT, EASE_IN_OUT, BOUNCE, SMOOTH)
- Funciones de relajación naturales

### 4. Coherencia
- Mismo estilo de animación en todo el sitio
- Constantes reutilizables
- Experiencia conectada e intencionada

### 5. Accesibilidad
- Respeto a `prefers-reduced-motion`
- Animaciones adaptativas
- Sitio utilizable para todos

### 6. Optimización de Rendimiento
- Web Animations API
- Optimización para móviles
- GPU acceleration

## 📄 Licencia

MIT

## 👥 Contribuir

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request.
