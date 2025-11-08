#!/bin/bash

echo "========================================"
echo "  Logo Animation Studio - Inicio Rapido"
echo "========================================"
echo ""

# Verificar si Python esta instalado
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python 3 no esta instalado"
    echo "Por favor instala Python 3.8 o superior"
    exit 1
fi

# Verificar si Node.js esta instalado
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js no esta instalado"
    echo "Por favor instala Node.js 16 o superior"
    exit 1
fi

echo "[1/4] Verificando dependencias del backend..."
cd backend

if [ ! -d "venv" ]; then
    echo "Creando entorno virtual de Python..."
    python3 -m venv venv
fi

source venv/bin/activate

if [ ! -f "db.sqlite3" ]; then
    echo "Instalando dependencias de Python..."
    pip install -r requirements.txt
    echo ""
    echo "Creando migraciones..."
    python manage.py makemigrations
    echo ""
    echo "Aplicando migraciones..."
    python manage.py migrate
    echo ""
    echo "Creando superusuario (opcional)..."
    echo "Presiona Enter para omitir"
    python manage.py createsuperuser --noinput 2>/dev/null || echo "Superusuario omitido"
fi

cd ..

echo ""
echo "[2/4] Verificando dependencias del frontend..."
cd frontend

if [ ! -d "node_modules" ]; then
    echo "Instalando dependencias de Node.js..."
    npm install
fi

cd ..

echo ""
echo "[3/4] Iniciando servidor Django (Backend)..."
cd backend
source venv/bin/activate
python manage.py runserver &
DJANGO_PID=$!
cd ..

echo ""
echo "[4/4] Iniciando servidor Vite (Frontend)..."
sleep 2
cd frontend
npm run dev &
VITE_PID=$!
cd ..

echo ""
echo "========================================"
echo "  Servidores iniciados!"
echo "========================================"
echo ""
echo "Backend Django: http://localhost:8000"
echo "Frontend React: http://localhost:5173"
echo ""
echo "Presiona Ctrl+C para detener los servidores"
echo ""

# Esperar a que el usuario presione Ctrl+C
trap "kill $DJANGO_PID $VITE_PID 2>/dev/null; exit" INT
wait

