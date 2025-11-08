# Logo Animation Studio - Web App Profesional

Aplicación web profesional para creación y animación de logos, construida con React.js y Django.

## Estructura del Proyecto

```
proyecto/
├── frontend/          # Aplicación React con Vite
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   └── package.json
├── backend/           # API Django REST Framework
│   ├── logo_studio/
│   ├── api/
│   └── manage.py
└── README_NEW.md
```

## Instalación

### Backend (Django)

1. Crear entorno virtual:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
```

2. Instalar dependencias:
```bash
pip install -r requirements.txt
```

3. Ejecutar migraciones:
```bash
python manage.py migrate
```

4. Crear superusuario (opcional):
```bash
python manage.py createsuperuser
```

5. Iniciar servidor:
```bash
python manage.py runserver
```

El backend estará disponible en `http://localhost:8000`

### Frontend (React)

1. Instalar dependencias:
```bash
cd frontend
npm install
```

2. Iniciar servidor de desarrollo:
```bash
npm run dev
```

El frontend estará disponible en `http://localhost:3000`

## Características

- ✅ Frontend React con Vite
- ✅ Backend Django REST Framework
- ✅ Procesamiento de imágenes
- ✅ Vectorización de imágenes
- ✅ Generación de logos desde texto
- ✅ Sistema de proyectos
- ✅ Plantillas de animación
- ✅ APIs RESTful

## Próximos Pasos

1. Migrar componentes HTML/CSS/JS a React
2. Implementar servicios de API
3. Configurar autenticación
4. Agregar exportación de videos/GIFs
5. Implementar sistema de guardado de proyectos

