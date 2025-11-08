# 🚀 Guía de Inicio Rápido

## Inicio Automático (Recomendado)

### Windows
```bash
start_project.bat
```

### Linux/Mac
```bash
chmod +x start_project.sh
./start_project.sh
```

## Inicio Manual

### 1. Backend (Django)

#### Primera vez (Setup inicial)
```bash
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Crear migraciones
python manage.py makemigrations

# Aplicar migraciones
python manage.py migrate

# (Opcional) Crear superusuario
python manage.py createsuperuser
```

#### Iniciar servidor
```bash
cd backend
venv\Scripts\activate  # Windows
# o
source venv/bin/activate  # Linux/Mac

python manage.py runserver
```

El backend estará disponible en: **http://localhost:8000**

### 2. Frontend (React + Vite)

#### Primera vez (Setup inicial)
```bash
cd frontend

# Instalar dependencias
npm install
```

#### Iniciar servidor de desarrollo
```bash
cd frontend
npm run dev
```

El frontend estará disponible en: **http://localhost:5173**

## 📋 Verificación

### Backend
- ✅ http://localhost:8000/admin - Panel de administración Django
- ✅ http://localhost:8000/api/ - API REST (debería mostrar JSON)

### Frontend
- ✅ http://localhost:5173 - Aplicación React

## 🔧 Solución de Problemas

### Error: "Python no encontrado"
- Instala Python 3.8 o superior desde https://www.python.org/
- Asegúrate de agregar Python al PATH durante la instalación

### Error: "Node.js no encontrado"
- Instala Node.js 16 o superior desde https://nodejs.org/
- Reinicia la terminal después de instalar

### Error: "Module not found" en Python
```bash
cd backend
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

### Error: "Module not found" en Node.js
```bash
cd frontend
npm install
```

### Error: "Port already in use"
- Backend (puerto 8000): Cambia el puerto en `python manage.py runserver 8001`
- Frontend (puerto 5173): Vite automáticamente usará el siguiente puerto disponible

### Error: CORS en el navegador
- Asegúrate de que el backend esté corriendo en http://localhost:8000
- Verifica que `CORS_ALLOWED_ORIGINS` en `backend/logo_studio/settings.py` incluya `http://localhost:5173`

## 📝 Variables de Entorno

### Frontend (.env en `frontend/`)
```env
REACT_APP_MESHY_API_KEY=tu-api-key-aqui
VITE_API_URL=http://localhost:8000/api
```

### Backend (.env en `backend/` - opcional)
```env
SECRET_KEY=tu-secret-key-aqui
DEBUG=True
```

## 🎯 Próximos Pasos

1. **Explorar la aplicación**: Navega a http://localhost:5173
2. **Probar animaciones**: Selecciona diferentes animaciones de la galería
3. **Probar motores 3D**: Ve a la pestaña "3D Engines"
4. **Cargar un logo**: Usa el botón "Cargar Imagen" en el header
5. **Generar logo desde texto**: Usa el botón "Crear Logo"

## 📚 Documentación Adicional

- [README.md](README.md) - Documentación completa del proyecto
- [frontend/src/docs/3D_ENGINES.md](frontend/src/docs/3D_ENGINES.md) - Documentación de motores 3D
- [frontend/src/docs/CSS3_ANIMATIONS.md](frontend/src/docs/CSS3_ANIMATIONS.md) - Documentación de animaciones CSS3

