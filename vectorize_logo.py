#!/usr/bin/env python3
"""
Script avanzado para vectorizar imágenes PNG/JPG a SVG usando Python
Usa múltiples técnicas: Potrace, OpenCV, PIL, y scikit-image
"""

import sys
import os
import json
from pathlib import Path

try:
    from PIL import Image
    import numpy as np
except ImportError:
    print("Instalando dependencias necesarias...")
    os.system("pip install Pillow numpy")
    from PIL import Image
    import numpy as np

try:
    import cv2
    HAS_OPENCV = True
except ImportError:
    HAS_OPENCV = False
    print("OpenCV no disponible. Instalando...")
    try:
        os.system("pip install opencv-python")
        import cv2
        HAS_OPENCV = True
    except:
        print("No se pudo instalar OpenCV. Usando método alternativo.")

try:
    from skimage import measure, filters, morphology
    HAS_SKIMAGE = True
except ImportError:
    HAS_SKIMAGE = False
    try:
        os.system("pip install scikit-image")
        from skimage import measure, filters, morphology
        HAS_SKIMAGE = True
    except:
        print("scikit-image no disponible. Usando método alternativo.")


class AdvancedVectorizer:
    def __init__(self, image_path):
        self.image_path = image_path
        self.image = None
        self.width = 0
        self.height = 0
        
    def load_image(self):
        """Cargar imagen"""
        try:
            self.image = Image.open(self.image_path)
            self.width, self.height = self.image.size
            print(f"Imagen cargada: {self.width}x{self.height}")
            return True
        except Exception as e:
            print(f"Error al cargar imagen: {e}")
            return False
    
    def preprocess_image(self, method='opencv'):
        """Preprocesar imagen para mejor detección de bordes"""
        if method == 'opencv' and HAS_OPENCV:
            # Convertir PIL a numpy array
            img_array = np.array(self.image.convert('RGB'))
            gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
            
            # Aplicar blur Gaussiano
            blurred = cv2.GaussianBlur(gray, (5, 5), 0)
            
            # Detección de bordes con Canny
            edges = cv2.Canny(blurred, 50, 150)
            
            # Dilatar bordes ligeramente para mejor conexión
            kernel = np.ones((2, 2), np.uint8)
            edges = cv2.dilate(edges, kernel, iterations=1)
            
            return edges, gray
        else:
            # Método alternativo con PIL
            gray = self.image.convert('L')
            gray_array = np.array(gray)
            
            # Aplicar filtro simple
            if HAS_SKIMAGE:
                blurred = filters.gaussian(gray_array, sigma=1)
                edges = filters.sobel(blurred)
                edges = (edges > np.percentile(edges, 90)).astype(np.uint8) * 255
            else:
                # Método básico
                edges = np.zeros_like(gray_array)
                threshold = np.mean(gray_array) * 0.7
                edges[gray_array < threshold] = 255
            
            return edges, gray_array
    
    def find_contours_opencv(self, edges):
        """Encontrar contornos usando OpenCV"""
        if not HAS_OPENCV:
            return []
        
        # Encontrar contornos
        contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        svg_paths = []
        for contour in contours:
            if len(contour) < 3:
                continue
            
            # Simplificar contorno
            epsilon = 0.02 * cv2.arcLength(contour, True)
            approx = cv2.approxPolyDP(contour, epsilon, True)
            
            if len(approx) < 2:
                continue
            
            # Convertir a path SVG
            path = self.contour_to_svg_path(approx, scale_x=200/self.width, scale_y=200/self.height)
            if path:
                svg_paths.append(path)
        
        return svg_paths
    
    def find_contours_skimage(self, edges):
        """Encontrar contornos usando scikit-image"""
        if not HAS_SKIMAGE:
            return []
        
        # Encontrar contornos
        contours = measure.find_contours(edges, 0.5)
        
        svg_paths = []
        for contour in contours:
            if len(contour) < 3:
                continue
            
            # Simplificar usando Douglas-Peucker
            simplified = self.douglas_peucker(contour, epsilon=1.5)
            
            if len(simplified) < 2:
                continue
            
            # Convertir a path SVG
            path = self.points_to_svg_path(simplified, scale_x=200/self.width, scale_y=200/self.height)
            if path:
                svg_paths.append(path)
        
        return svg_paths
    
    def find_contours_basic(self, edges):
        """Método básico de detección de contornos"""
        svg_paths = []
        visited = set()
        height, width = edges.shape
        
        def trace_contour(start_x, start_y):
            contour = []
            stack = [(start_x, start_y)]
            directions = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]
            
            while stack:
                x, y = stack.pop()
                if (x, y) in visited or x < 0 or x >= width or y < 0 or y >= height:
                    continue
                if edges[y, x] == 0:
                    continue
                
                visited.add((x, y))
                contour.append((x, y))
                
                for dx, dy in directions:
                    nx, ny = x + dx, y + dy
                    if (nx, ny) not in visited and 0 <= nx < width and 0 <= ny < height:
                        if edges[ny, nx] > 0:
                            stack.append((nx, ny))
            
            return contour
        
        # Encontrar todos los contornos
        for y in range(0, height, 2):
            for x in range(0, width, 2):
                if (x, y) not in visited and edges[y, x] > 0:
                    contour = trace_contour(x, y)
                    if len(contour) > 10:
                        path = self.points_to_svg_path(contour, scale_x=200/width, scale_y=200/height)
                        if path:
                            svg_paths.append(path)
        
        return svg_paths
    
    def douglas_peucker(self, points, epsilon=1.0):
        """Algoritmo Douglas-Peucker para simplificar paths"""
        if len(points) <= 2:
            return points
        
        def point_to_line_distance(point, line_start, line_end):
            x0, y0 = point
            x1, y1 = line_start
            x2, y2 = line_end
            
            numerator = abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1)
            denominator = np.sqrt((y2 - y1)**2 + (x2 - x1)**2)
            return numerator / denominator if denominator > 0 else 0
        
        def simplify_recursive(points, epsilon):
            if len(points) <= 2:
                return points
            
            max_distance = 0
            max_index = 0
            end = len(points) - 1
            
            for i in range(1, end):
                distance = point_to_line_distance(points[i], points[0], points[end])
                if distance > max_distance:
                    max_distance = distance
                    max_index = i
            
            if max_distance > epsilon:
                left = simplify_recursive(points[:max_index + 1], epsilon)
                right = simplify_recursive(points[max_index:], epsilon)
                return left[:-1] + right
            else:
                return [points[0], points[end]]
        
        return simplify_recursive(points, epsilon)
    
    def contour_to_svg_path(self, contour, scale_x=1, scale_y=1):
        """Convertir contorno OpenCV a path SVG"""
        if len(contour) < 2:
            return None
        
        points = [(int(p[0][0] * scale_x), int(p[0][1] * scale_y)) for p in contour]
        return self.points_to_svg_path(points)
    
    def points_to_svg_path(self, points, scale_x=1, scale_y=1, use_bezier=True):
        """Convertir puntos a path SVG con curvas Bezier opcionales"""
        if len(points) < 2:
            return None
        
        # Escalar puntos
        scaled = [(float(x) * scale_x, float(y) * scale_y) for x, y in points]
        
        if len(scaled) == 2:
            return f"M {scaled[0][0]} {scaled[0][1]} L {scaled[1][0]} {scaled[1][1]}"
        
        if use_bezier and len(scaled) > 3:
            # Usar curvas Bezier suaves
            path = f"M {scaled[0][0]} {scaled[0][1]}"
            for i in range(len(scaled) - 1):
                p0 = scaled[max(0, i - 1)]
                p1 = scaled[i]
                p2 = scaled[i + 1]
                p3 = scaled[min(len(scaled) - 1, i + 2)]
                
                # Calcular puntos de control
                cp1x = p1[0] + (p2[0] - p0[0]) / 6
                cp1y = p1[1] + (p2[1] - p0[1]) / 6
                cp2x = p2[0] - (p3[0] - p1[0]) / 6
                cp2y = p2[1] - (p3[1] - p1[1]) / 6
                
                path += f" C {cp1x} {cp1y}, {cp2x} {cp2y}, {p2[0]} {p2[1]}"
            path += " Z"
            return path
        else:
            # Usar líneas rectas
            path = f"M {scaled[0][0]} {scaled[0][1]}"
            for point in scaled[1:]:
                path += f" L {point[0]} {point[1]}"
            path += " Z"
            return path
    
    def vectorize(self, method='auto'):
        """Vectorizar imagen usando el mejor método disponible"""
        if not self.load_image():
            return []
        
        # Preprocesar imagen
        edges, gray = self.preprocess_image()
        
        svg_paths = []
        
        # Intentar diferentes métodos según disponibilidad
        if method == 'auto':
            if HAS_OPENCV:
                print("Usando OpenCV para vectorización...")
                svg_paths = self.find_contours_opencv(edges)
            elif HAS_SKIMAGE:
                print("Usando scikit-image para vectorización...")
                svg_paths = self.find_contours_skimage(edges)
            else:
                print("Usando método básico para vectorización...")
                svg_paths = self.find_contours_basic(edges)
        elif method == 'opencv' and HAS_OPENCV:
            svg_paths = self.find_contours_opencv(edges)
        elif method == 'skimage' and HAS_SKIMAGE:
            svg_paths = self.find_contours_skimage(edges)
        else:
            svg_paths = self.find_contours_basic(edges)
        
        print(f"Vectorización completada: {len(svg_paths)} paths generados")
        return svg_paths


def main():
    """Función principal"""
    if len(sys.argv) < 2:
        print("Uso: python vectorize_logo.py <imagen> [método]")
        print("Métodos: auto, opencv, skimage, basic")
        sys.exit(1)
    
    image_path = sys.argv[1]
    method = sys.argv[2] if len(sys.argv) > 2 else 'auto'
    
    if not os.path.exists(image_path):
        print(f"Error: No se encontró el archivo {image_path}")
        sys.exit(1)
    
    # Vectorizar
    vectorizer = AdvancedVectorizer(image_path)
    svg_paths = vectorizer.vectorize(method=method)
    
    # Salida en formato JSON para fácil integración
    output = {
        'paths': svg_paths,
        'count': len(svg_paths),
        'image': image_path
    }
    
    print(json.dumps(output, indent=2))


if __name__ == '__main__':
    main()

