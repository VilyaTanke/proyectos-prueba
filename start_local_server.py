#!/usr/bin/env python3
"""
Servidor HTTP simple para servir archivos locales
Soluciona problemas de CORS al abrir archivos directamente
"""

import http.server
import socketserver
import os
import sys

PORT = 8000

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Agregar headers CORS para permitir acceso local
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

def run_server(port=8000):
    """Ejecutar servidor HTTP"""
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    with socketserver.TCPServer(("", port), MyHTTPRequestHandler) as httpd:
        print("=" * 50)
        print(f"Servidor HTTP iniciado en http://localhost:{port}")
        print("=" * 50)
        print(f"\nAbre tu navegador y ve a:")
        print(f"  http://localhost:{port}/index.html")
        print("\nPresiona Ctrl+C para detener el servidor\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\nDeteniendo servidor...")
            httpd.server_close()
            print("Servidor detenido.")

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    run_server(port)

