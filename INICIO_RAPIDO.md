# 🚀 Inicio Rápido - Logo Animation Studio

## Método más rápido (Windows)

1. **Doble clic en `start_project.bat`**
   - El script hará todo automáticamente
   - Se abrirán 2 ventanas: una para Django y otra para React

2. **Espera a que ambos servidores inicien**
   - Backend: http://localhost:8000
   - Frontend: http://localhost:5173

3. **Abre tu navegador en:**
   ```
   http://localhost:5173
   ```

## Método manual (paso a paso)

### Paso 1: Backend (Django)

Abre una terminal y ejecuta:

```bash
cd backend

# Crear entorno virtual (solo primera vez)
python -m venv venv

# Activar entorno virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Instalar dependencias (solo primera vez)
pip install -r requirements.txt

# Crear base de datos (solo primera vez)
python manage.py migrate

# Iniciar servidor
python manage.py runserver
```

✅ Backend corriendo en: http://localhost:8000

### Paso 2: Frontend (React)

Abre **otra terminal** y ejecuta:

```bash
cd frontend

# Instalar dependencias (solo primera vez)
npm install

# Iniciar servidor de desarrollo
npm run dev
```

✅ Frontend corriendo en: http://localhost:5173

## ✅ Verificación

1. Abre http://localhost:5173 en tu navegador
2. Deberías ver la aplicación funcionando
3. Prueba las animaciones y los motores 3D

## 🔧 Solución de Problemas Comunes

### "Python no encontrado"
- Instala Python 3.8+ desde https://www.python.org/
- Marca "Add Python to PATH" durante la instalación

### "Node.js no encontrado"
- Instala Node.js 16+ desde https://nodejs.org/
- Reinicia la terminal después de instalar

### "Puerto ya en uso"
- Cierra otros programas que usen los puertos 8000 o 5173
- O cambia el puerto en los comandos:
  - Django: `python manage.py runserver 8001`
  - Vite: `npm run dev -- --port 5174`

### "Error de CORS"
- Asegúrate de que el backend esté corriendo en http://localhost:8000
- Verifica que `CORS_ALLOWED_ORIGINS` en `backend/logo_studio/settings.py` incluya `http://localhost:5173`

## 📚 Próximos Pasos

1. Explora las animaciones CSS en la galería
2. Prueba los motores 3D (Spline, Three.js, WebGL, Meshy.ai)
3. Carga un logo SVG para animar
4. Genera un logo desde texto
5. Experimenta con las propiedades de animación

## 🆘 Ayuda

- Ver [QUICK_START.md](QUICK_START.md) para más detalles
- Ver [README.md](README.md) para documentación completa

