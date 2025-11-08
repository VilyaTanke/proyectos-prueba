@echo off
echo ========================================
echo Iniciando servidor HTTP local
echo ========================================
echo.
echo El servidor se iniciara en: http://localhost:8000
echo.
echo Abre tu navegador y ve a: http://localhost:8000/index.html
echo.
echo Presiona Ctrl+C para detener el servidor
echo.

REM Verificar si Python esta instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python no esta instalado
    echo Por favor instala Python desde https://www.python.org/
    pause
    exit /b 1
)

REM Iniciar servidor HTTP simple
python -m http.server 8000

pause

