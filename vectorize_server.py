#!/usr/bin/env python3
"""
Servidor HTTP simple para vectorizar imágenes desde JavaScript
"""

from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import urllib.parse
import os
from vectorize_logo import AdvancedVectorizer

class VectorizeHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        """Manejar peticiones GET"""
        if self.path.startswith('/vectorize?'):
            # Parsear parámetros
            parsed_path = urllib.parse.urlparse(self.path)
            params = urllib.parse.parse_qs(parsed_path.query)
            
            image_path = params.get('image', [''])[0]
            method = params.get('method', ['auto'])[0]
            
            if not image_path or not os.path.exists(image_path):
                self.send_response(404)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({'error': 'Imagen no encontrada'}).encode())
                return
            
            # Vectorizar
            try:
                vectorizer = AdvancedVectorizer(image_path)
                svg_paths = vectorizer.vectorize(method=method)
                
                response = {
                    'success': True,
                    'paths': svg_paths,
                    'count': len(svg_paths),
                    'image': image_path
                }
                
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps(response).encode())
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({'error': str(e)}).encode())
        else:
            self.send_response(404)
            self.end_headers()
    
    def do_OPTIONS(self):
        """Manejar CORS preflight"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def log_message(self, format, *args):
        """Silenciar logs"""
        pass


def run_server(port=8000):
    """Ejecutar servidor"""
    server_address = ('', port)
    httpd = HTTPServer(server_address, VectorizeHandler)
    print(f"Servidor de vectorización iniciado en http://localhost:{port}")
    print("Presiona Ctrl+C para detener")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nDeteniendo servidor...")
        httpd.server_close()


if __name__ == '__main__':
    import sys
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    run_server(port)

