@echo off
echo ========================================
echo   Logo Animation Studio - Inicio Rapido
echo ========================================
echo.

REM Verificar si Python esta instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python no esta instalado o no esta en el PATH
    echo Por favor instala Python 3.8 o superior
    pause
    exit /b 1
)

REM Verificar si Node.js esta instalado
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js no esta instalado o no esta en el PATH
    echo Por favor instala Node.js 16 o superior
    pause
    exit /b 1
)

echo [1/4] Verificando dependencias del backend...
cd backend
if not exist "venv" (
    echo Creando entorno virtual de Python...
    python -m venv venv
)
call venv\Scripts\activate.bat

if not exist "db.sqlite3" (
    echo Instalando dependencias de Python...
    pip install -r requirements.txt
    echo.
    echo Creando migraciones...
    python manage.py makemigrations
    echo.
    echo Aplicando migraciones...
    python manage.py migrate
    echo.
    echo Creando superusuario (opcional)...
    echo Presiona Enter para omitir o escribe 'yes' para crear uno
    python manage.py createsuperuser --noinput 2>nul || echo Superusuario omitido
)

cd ..

echo.
echo [2/4] Verificando dependencias del frontend...
cd frontend
if not exist "node_modules" (
    echo Instalando dependencias de Node.js...
    call npm install
)
cd ..

echo.
echo [3/4] Iniciando servidor Django (Backend)...
start "Django Backend" cmd /k "cd backend && call venv\Scripts\activate.bat && python manage.py runserver"

echo.
echo [4/4] Iniciando servidor Vite (Frontend)...
timeout /t 3 /nobreak >nul
start "React Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo   Servidores iniciados!
echo ========================================
echo.
echo Backend Django: http://localhost:8000
echo Frontend React: http://localhost:5173
echo.
echo Presiona cualquier tecla para cerrar esta ventana...
pause >nul

