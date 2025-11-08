@echo off
echo ========================================
echo Vectorizando Ivanje2.png a SVG
echo ========================================
echo.

REM Verificar si Python esta instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python no esta instalado
    pause
    exit /b 1
)

REM Verificar si el archivo existe
if not exist "Ivanje2.png" (
    echo ERROR: No se encontro Ivanje2.png
    pause
    exit /b 1
)

echo Vectorizando Ivanje2.png...
python vectorize_logo.py Ivanje2.png

echo.
echo Vectorizacion completada!
pause

