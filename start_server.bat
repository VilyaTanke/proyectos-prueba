@echo off
echo ========================================
echo Iniciando servidor de vectorizacion Python
echo ========================================
echo.

REM Verificar si Python esta instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python no esta instalado o no esta en el PATH
    echo Por favor instala Python desde https://www.python.org/
    pause
    exit /b 1
)

echo Verificando dependencias Python...
python -c "import cv2, numpy, PIL, skimage" >nul 2>&1
if errorlevel 1 (
    echo Instalando dependencias necesarias...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo ERROR: No se pudieron instalar las dependencias
        pause
        exit /b 1
    )
)

echo.
echo Iniciando servidor en http://localhost:8000
echo Presiona Ctrl+C para detener
echo.
python vectorize_server.py

pause

