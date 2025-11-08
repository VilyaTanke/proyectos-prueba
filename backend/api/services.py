"""
Servicios para procesamiento de imágenes y vectorización
"""
import os
from PIL import Image
import numpy as np
try:
    import cv2
    HAS_OPENCV = True
except ImportError:
    HAS_OPENCV = False

try:
    from skimage import measure, filters
    HAS_SKIMAGE = True
except ImportError:
    HAS_SKIMAGE = False


class ImageProcessor:
    """Procesador de imágenes para aplicar filtros y ajustes"""
    
    def process(self, image_file, operation, **params):
        """Procesa una imagen según la operación especificada"""
        img = Image.open(image_file)
        
        if operation == 'grayscale':
            img = img.convert('L').convert('RGB')
        elif operation == 'sepia':
            img = self._apply_sepia(img)
        elif operation == 'invert':
            img = self._apply_invert(img)
        elif operation == 'brightness':
            factor = params.get('factor', 1.0)
            img = self._adjust_brightness(img, factor)
        elif operation == 'contrast':
            factor = params.get('factor', 1.0)
            img = self._adjust_contrast(img, factor)
        
        # Guardar imagen procesada
        output_path = f'media/processed_{image_file.name}'
        os.makedirs('media', exist_ok=True)
        img.save(output_path)
        
        return f'/media/processed_{image_file.name}'
    
    def _apply_sepia(self, img):
        """Aplica filtro sepia"""
        img_array = np.array(img)
        sepia = np.array([[0.272, 0.534, 0.131],
                         [0.349, 0.686, 0.168],
                         [0.393, 0.769, 0.189]])
        sepia_img = img_array.dot(sepia.T)
        sepia_img = np.clip(sepia_img, 0, 255).astype(np.uint8)
        return Image.fromarray(sepia_img)
    
    def _apply_invert(self, img):
        """Invierte los colores"""
        return Image.eval(img, lambda x: 255 - x)
    
    def _adjust_brightness(self, img, factor):
        """Ajusta el brillo"""
        img_array = np.array(img)
        bright_img = np.clip(img_array * factor, 0, 255).astype(np.uint8)
        return Image.fromarray(bright_img)
    
    def _adjust_contrast(self, img, factor):
        """Ajusta el contraste"""
        img_array = np.array(img)
        mean = img_array.mean()
        contrast_img = np.clip((img_array - mean) * factor + mean, 0, 255).astype(np.uint8)
        return Image.fromarray(contrast_img)


class Vectorizer:
    """Vectorizador de imágenes a SVG"""
    
    def vectorize_from_file(self, image_file, method='auto'):
        """Vectoriza una imagen desde un archivo"""
        img = Image.open(image_file)
        img_array = np.array(img.convert('RGB'))
        
        if method == 'auto':
            if HAS_OPENCV:
                return self._vectorize_opencv(img_array)
            elif HAS_SKIMAGE:
                return self._vectorize_skimage(img_array)
            else:
                return self._vectorize_basic(img_array)
        elif method == 'opencv' and HAS_OPENCV:
            return self._vectorize_opencv(img_array)
        elif method == 'skimage' and HAS_SKIMAGE:
            return self._vectorize_skimage(img_array)
        else:
            return self._vectorize_basic(img_array)
    
    def _vectorize_opencv(self, img_array):
        """Vectoriza usando OpenCV"""
        gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        edges = cv2.Canny(gray, 50, 150)
        contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        paths = []
        for contour in contours:
            if len(contour) > 2:
                path = self._contour_to_path(contour)
                if path:
                    paths.append(path)
        return paths
    
    def _vectorize_skimage(self, img_array):
        """Vectoriza usando scikit-image"""
        gray = np.mean(img_array, axis=2).astype(np.uint8)
        edges = filters.sobel(gray)
        contours = measure.find_contours(edges, 0.5)
        
        paths = []
        for contour in contours:
            if len(contour) > 2:
                path = self._contour_to_path(contour)
                if path:
                    paths.append(path)
        return paths
    
    def _vectorize_basic(self, img_array):
        """Vectorización básica"""
        # Implementación básica
        return []
    
    def _contour_to_path(self, contour):
        """Convierte un contorno a path SVG"""
        if len(contour) < 3:
            return None
        
        path_data = f"M {contour[0][0]},{contour[0][1]} "
        for point in contour[1:]:
            path_data += f"L {point[0]},{point[1]} "
        path_data += "Z"
        
        return path_data


class TextLogoGenerator:
    """Generador de logos desde texto"""
    
    def generate_from_text(self, text, settings):
        """Genera un SVG desde texto"""
        # Implementación básica - se puede mejorar
        font_size = settings.get('fontSize', 80)
        font_family = settings.get('fontFamily', 'Arial, sans-serif')
        text_color = settings.get('textColor', '#ffffff')
        stroke_color = settings.get('strokeColor', '#00d4ff')
        stroke_width = settings.get('strokeWidth', 2)
        
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200">
            <text x="200" y="100" text-anchor="middle" dominant-baseline="middle" 
                  fill="{text_color}" stroke="{stroke_color}" stroke-width="{stroke_width}" 
                  font-family="{font_family}" font-size="{font_size}">{text}</text>
        </svg>'''
        
        return svg

