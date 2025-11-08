@echo off
echo ====================================
echo Setup Logo Animation Studio
echo ====================================
echo.

echo [1/4] Configurando Backend...
cd backend
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
echo Backend configurado!
echo.

echo [2/4] Configurando Frontend...
cd ..\frontend
npm install
echo Frontend configurado!
echo.

echo [3/4] Creando directorios necesarios...
cd ..\backend
if not exist "media" mkdir media
if not exist "media\logos" mkdir media\logos
echo Directorios creados!
echo.

echo [4/4] Setup completado!
echo.
echo Para iniciar el backend:
echo   cd backend
echo   venv\Scripts\activate
echo   python manage.py runserver
echo.
echo Para iniciar el frontend:
echo   cd frontend
echo   npm run dev
echo.
pause

