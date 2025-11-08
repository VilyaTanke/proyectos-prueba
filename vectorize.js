// Script avanzado para vectorizar imágenes (PNG/JPG) a SVG
// Usa técnicas avanzadas: Canny edge detection, Douglas-Peucker, Bezier curves

class AdvancedLogoVectorizer {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.image = null;
        this.imageData = null;
        this.width = 0;
        this.height = 0;
    }

    async loadImage(imagePath) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                this.image = img;
                this.width = img.width;
                this.height = img.height;
                resolve(img);
            };
            img.onerror = reject;
            img.src = imagePath;
        });
    }

    createCanvas() {
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.ctx = this.canvas.getContext('2d');
        this.ctx.drawImage(this.image, 0, 0);
        this.imageData = this.ctx.getImageData(0, 0, this.width, this.height);
    }

    // Convertir a escala de grises
    toGrayscale() {
        const data = this.imageData.data;
        const gray = new Uint8Array(this.width * this.height);
        
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const a = data[i + 3];
            // Fórmula estándar de luminancia
            gray[i / 4] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        }
        
        return gray;
    }

    // Aplicar filtro Gaussiano para suavizar
    gaussianBlur(grayData, radius = 1) {
        const blurred = new Uint8Array(this.width * this.height);
        const kernel = this.createGaussianKernel(radius);
        const kernelSize = kernel.length;
        const half = Math.floor(kernelSize / 2);
        
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                let sum = 0;
                let weight = 0;
                
                for (let ky = 0; ky < kernelSize; ky++) {
                    for (let kx = 0; kx < kernelSize; kx++) {
                        const px = x + kx - half;
                        const py = y + ky - half;
                        
                        if (px >= 0 && px < this.width && py >= 0 && py < this.height) {
                            const idx = py * this.width + px;
                            const w = kernel[ky][kx];
                            sum += grayData[idx] * w;
                            weight += w;
                        }
                    }
                }
                
                blurred[y * this.width + x] = weight > 0 ? sum / weight : grayData[y * this.width + x];
            }
        }
        
        return blurred;
    }

    createGaussianKernel(radius) {
        const size = radius * 2 + 1;
        const kernel = [];
        const sigma = radius / 3;
        let sum = 0;
        
        for (let y = 0; y < size; y++) {
            kernel[y] = [];
            for (let x = 0; x < size; x++) {
                const dx = x - radius;
                const dy = y - radius;
                const value = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
                kernel[y][x] = value;
                sum += value;
            }
        }
        
        // Normalizar
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                kernel[y][x] /= sum;
            }
        }
        
        return kernel;
    }

    // Detección de bordes con algoritmo Canny mejorado
    cannyEdgeDetection(grayData, lowThreshold = 50, highThreshold = 150) {
        // Paso 1: Aplicar Sobel para obtener gradientes
        const sobelX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
        const sobelY = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];
        
        const magnitude = new Float32Array(this.width * this.height);
        const direction = new Float32Array(this.width * this.height);
        
        for (let y = 1; y < this.height - 1; y++) {
            for (let x = 1; x < this.width - 1; x++) {
                let gx = 0, gy = 0;
                
                for (let i = -1; i <= 1; i++) {
                    for (let j = -1; j <= 1; j++) {
                        const idx = (y + i) * this.width + (x + j);
                        const pixel = grayData[idx] || 0;
                        gx += pixel * sobelX[i + 1][j + 1];
                        gy += pixel * sobelY[i + 1][j + 1];
                    }
                }
                
                const mag = Math.sqrt(gx * gx + gy * gy);
                magnitude[y * this.width + x] = mag;
                direction[y * this.width + x] = Math.atan2(gy, gx);
            }
        }
        
        // Paso 2: Non-maximum suppression
        const suppressed = new Uint8Array(this.width * this.height);
        for (let y = 1; y < this.height - 1; y++) {
            for (let x = 1; x < this.width - 1; x++) {
                const idx = y * this.width + x;
                const angle = direction[idx];
                const mag = magnitude[idx];
                
                let neighbor1 = 0, neighbor2 = 0;
                
                // Determinar vecinos según la dirección
                if ((angle >= -Math.PI / 8 && angle < Math.PI / 8) || 
                    (angle >= 7 * Math.PI / 8 || angle < -7 * Math.PI / 8)) {
                    // Horizontal
                    neighbor1 = magnitude[y * this.width + (x + 1)];
                    neighbor2 = magnitude[y * this.width + (x - 1)];
                } else if ((angle >= Math.PI / 8 && angle < 3 * Math.PI / 8) ||
                          (angle >= -7 * Math.PI / 8 && angle < -5 * Math.PI / 8)) {
                    // Diagonal 45°
                    neighbor1 = magnitude[(y - 1) * this.width + (x + 1)];
                    neighbor2 = magnitude[(y + 1) * this.width + (x - 1)];
                } else if ((angle >= 3 * Math.PI / 8 && angle < 5 * Math.PI / 8) ||
                          (angle >= -5 * Math.PI / 8 && angle < -3 * Math.PI / 8)) {
                    // Vertical
                    neighbor1 = magnitude[(y - 1) * this.width + x];
                    neighbor2 = magnitude[(y + 1) * this.width + x];
                } else {
                    // Diagonal -45°
                    neighbor1 = magnitude[(y - 1) * this.width + (x - 1)];
                    neighbor2 = magnitude[(y + 1) * this.width + (x + 1)];
                }
                
                if (mag >= neighbor1 && mag >= neighbor2 && mag > lowThreshold) {
                    suppressed[idx] = mag > highThreshold ? 255 : 128;
                }
            }
        }
        
        // Paso 3: Hysteresis thresholding
        const edges = new Uint8Array(this.width * this.height);
        const visited = new Set();
        
        const traceEdge = (x, y) => {
            if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
            const idx = y * this.width + x;
            if (visited.has(idx)) return;
            visited.add(idx);
            
            if (suppressed[idx] === 255) {
                edges[idx] = 255;
                
                // Rastrear vecinos
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        if (dx === 0 && dy === 0) continue;
                        const nx = x + dx;
                        const ny = y + dy;
                        const nIdx = ny * this.width + nx;
                        if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height) {
                            if (suppressed[nIdx] === 128 && !visited.has(nIdx)) {
                                traceEdge(nx, ny);
                            }
                        }
                    }
                }
            }
        };
        
        // Rastrear desde todos los bordes fuertes
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (suppressed[y * this.width + x] === 255) {
                    traceEdge(x, y);
                }
            }
        }
        
        return edges;
    }

    // Simplificar path usando algoritmo Douglas-Peucker
    douglasPeucker(points, epsilon = 1.0) {
        if (points.length <= 2) return points;
        
        let maxDistance = 0;
        let maxIndex = 0;
        const end = points.length - 1;
        
        for (let i = 1; i < end; i++) {
            const distance = this.pointToLineDistance(points[i], points[0], points[end]);
            if (distance > maxDistance) {
                maxDistance = distance;
                maxIndex = i;
            }
        }
        
        if (maxDistance > epsilon) {
            const left = this.douglasPeucker(points.slice(0, maxIndex + 1), epsilon);
            const right = this.douglasPeucker(points.slice(maxIndex), epsilon);
            return left.slice(0, -1).concat(right);
        } else {
            return [points[0], points[end]];
        }
    }

    pointToLineDistance(point, lineStart, lineEnd) {
        const A = point.x - lineStart.x;
        const B = point.y - lineStart.y;
        const C = lineEnd.x - lineStart.x;
        const D = lineEnd.y - lineStart.y;
        
        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;
        
        if (lenSq !== 0) param = dot / lenSq;
        
        let xx, yy;
        if (param < 0) {
            xx = lineStart.x;
            yy = lineStart.y;
        } else if (param > 1) {
            xx = lineEnd.x;
            yy = lineEnd.y;
        } else {
            xx = lineStart.x + param * C;
            yy = lineStart.y + param * D;
        }
        
        const dx = point.x - xx;
        const dy = point.y - yy;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // Convertir puntos a curvas Bezier suaves
    pointsToBezierPath(points) {
        if (points.length < 2) return '';
        if (points.length === 2) {
            return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
        }
        
        let path = `M ${points[0].x} ${points[0].y}`;
        
        for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[Math.max(0, i - 1)];
            const p1 = points[i];
            const p2 = points[i + 1];
            const p3 = points[Math.min(points.length - 1, i + 2)];
            
            // Calcular puntos de control para curva suave
            const cp1x = p1.x + (p2.x - p0.x) / 6;
            const cp1y = p1.y + (p2.y - p0.y) / 6;
            const cp2x = p2.x - (p3.x - p1.x) / 6;
            const cp2y = p2.y - (p3.y - p1.y) / 6;
            
            path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
        }
        
        return path;
    }

    // Rastrear contornos desde bordes detectados
    traceContours(edges) {
        const contours = [];
        const visited = new Set();
        const directions = [
            [1, 0], [1, 1], [0, 1], [-1, 1],
            [-1, 0], [-1, -1], [0, -1], [1, -1]
        ];
        
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const idx = y * this.width + x;
                if (edges[idx] === 255 && !visited.has(idx)) {
                    const contour = this.traceSingleContour(x, y, edges, visited, directions);
                    if (contour.length > 10) {
                        contours.push(contour);
                    }
                }
            }
        }
        
        return contours;
    }

    traceSingleContour(startX, startY, edges, visited, directions) {
        const contour = [];
        let x = startX;
        let y = startY;
        const localVisited = new Set();
        const maxLength = 5000;
        
        do {
            const idx = y * this.width + x;
            const key = `${x},${y}`;
            
            if (localVisited.has(key)) break;
            localVisited.add(key);
            visited.add(idx);
            contour.push({ x, y });
            
            let found = false;
            for (const [dx, dy] of directions) {
                const nx = x + dx;
                const ny = y + dy;
                
                if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height) {
                    const nIdx = ny * this.width + nx;
                    if (edges[nIdx] === 255 && !localVisited.has(`${nx},${ny}`)) {
                        x = nx;
                        y = ny;
                        found = true;
                        break;
                    }
                }
            }
            
            if (!found) break;
        } while (contour.length < maxLength);
        
        return contour;
    }

    // Método principal de vectorización
    async vectorize(imagePath, options = {}) {
        const {
            blurRadius = 1,
            lowThreshold = 50,
            highThreshold = 150,
            simplifyEpsilon = 1.5,
            useBezier = true,
            scaleX = 200,
            scaleY = 200
        } = options;
        
        try {
            await this.loadImage(imagePath);
            this.createCanvas();
            
            // Paso 1: Convertir a escala de grises
            const grayData = this.toGrayscale();
            
            // Paso 2: Aplicar blur suave
            const blurred = this.gaussianBlur(grayData, blurRadius);
            
            // Paso 3: Detectar bordes con Canny
            const edges = this.cannyEdgeDetection(blurred, lowThreshold, highThreshold);
            
            // Paso 4: Rastrear contornos
            const contours = this.traceContours(edges);
            
            // Paso 5: Simplificar y convertir a SVG paths
            const svgPaths = [];
            const scaleFactorX = scaleX / this.width;
            const scaleFactorY = scaleY / this.height;
            
            contours.forEach(contour => {
                // Escalar puntos
                const scaledPoints = contour.map(p => ({
                    x: p.x * scaleFactorX,
                    y: p.y * scaleFactorY
                }));
                
                // Simplificar
                const simplified = this.douglasPeucker(scaledPoints, simplifyEpsilon);
                
                if (simplified.length > 2) {
                    // Convertir a path SVG
                    let path;
                    if (useBezier && simplified.length > 3) {
                        path = this.pointsToBezierPath(simplified);
                    } else {
                        path = `M ${simplified[0].x} ${simplified[0].y}`;
                        for (let i = 1; i < simplified.length; i++) {
                            path += ` L ${simplified[i].x} ${simplified[i].y}`;
                        }
                        path += ' Z';
                    }
                    svgPaths.push(path);
                }
            });
            
            return svgPaths;
        } catch (error) {
            console.error('Error en vectorización avanzada:', error);
            return [];
        }
    }
}

// Función simplificada para uso directo
async function vectorizeLogoAdvanced(imagePath, options = {}) {
    const vectorizer = new AdvancedLogoVectorizer();
    return await vectorizer.vectorize(imagePath, options);
}

// Exportar para uso global
window.AdvancedLogoVectorizer = AdvancedLogoVectorizer;
window.vectorizeLogoAdvanced = vectorizeLogoAdvanced;

// Mantener compatibilidad con versión anterior
window.vectorizeLogoSimple = async function(imagePath) {
    // Usar vectorización avanzada con configuración por defecto
    return await vectorizeLogoAdvanced(imagePath, {
        blurRadius: 1,
        lowThreshold: 50,
        highThreshold: 150,
        simplifyEpsilon: 1.5,
        useBezier: true
    });
};
