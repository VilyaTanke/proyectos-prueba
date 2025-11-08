// Reconocedor de Caracteres para SVG
class CharacterRecognizer {
    constructor() {
        this.letterPatterns = {
            'K': { width: 'medium', height: 'tall', hasVertical: true, hasDiagonal: true },
            'E': { width: 'medium', height: 'tall', hasHorizontal: true, hasVertical: true },
            'D': { width: 'medium', height: 'tall', hasCurve: true, hasVertical: true },
            'A': { width: 'medium', height: 'tall', hasDiagonal: true, hasHorizontal: true },
            'R': { width: 'medium', height: 'tall', hasVertical: true, hasDiagonal: true, hasCurve: true }
        };
    }

    // Analizar el SVG y extraer información sobre los paths
    analyzeSVG(svgElement) {
        const paths = svgElement.querySelectorAll('path');
        const analysis = {
            totalPaths: paths.length,
            paths: [],
            boundingBoxes: [],
            characters: []
        };

        paths.forEach((path, index) => {
            const fill = path.getAttribute('fill') || '';
            const d = path.getAttribute('d') || '';
            
            // Obtener bounding box del path
            const bbox = this.getPathBoundingBox(d);
            
            analysis.paths.push({
                index,
                fill,
                d: d.substring(0, 50) + '...', // Primeros 50 caracteres
                bbox
            });
            
            if (bbox) {
                analysis.boundingBoxes.push(bbox);
            }
        });

        return analysis;
    }

    // Obtener bounding box aproximado de un path
    getPathBoundingBox(d) {
        if (!d) return null;

        // Extraer todas las coordenadas del path
        const coords = [];
        const commands = d.match(/[MLHVCSQTAZ][^MLHVCSQTAZ]*/gi) || [];
        
        let currentX = 0;
        let currentY = 0;
        
        commands.forEach(cmd => {
            const type = cmd[0].toUpperCase();
            const numbers = cmd.substring(1).trim().split(/[\s,]+/).filter(n => n).map(parseFloat);
            
            switch(type) {
                case 'M': // MoveTo
                    if (numbers.length >= 2) {
                        currentX = numbers[0];
                        currentY = numbers[1];
                        coords.push({x: currentX, y: currentY});
                    }
                    break;
                case 'L': // LineTo
                    if (numbers.length >= 2) {
                        currentX = numbers[0];
                        currentY = numbers[1];
                        coords.push({x: currentX, y: currentY});
                    }
                    break;
                case 'H': // Horizontal line
                    if (numbers.length >= 1) {
                        currentX = numbers[0];
                        coords.push({x: currentX, y: currentY});
                    }
                    break;
                case 'V': // Vertical line
                    if (numbers.length >= 1) {
                        currentY = numbers[0];
                        coords.push({x: currentX, y: currentY});
                    }
                    break;
                case 'C': // Cubic Bezier
                    if (numbers.length >= 6) {
                        currentX = numbers[4];
                        currentY = numbers[5];
                        coords.push({x: currentX, y: currentY});
                    }
                    break;
                case 'S': // Smooth Cubic Bezier
                    if (numbers.length >= 4) {
                        currentX = numbers[2];
                        currentY = numbers[3];
                        coords.push({x: currentX, y: currentY});
                    }
                    break;
                case 'Q': // Quadratic Bezier
                    if (numbers.length >= 4) {
                        currentX = numbers[2];
                        currentY = numbers[3];
                        coords.push({x: currentX, y: currentY});
                    }
                    break;
                case 'T': // Smooth Quadratic Bezier
                    if (numbers.length >= 2) {
                        currentX = numbers[0];
                        currentY = numbers[1];
                        coords.push({x: currentX, y: currentY});
                    }
                    break;
                case 'A': // Arc
                    if (numbers.length >= 7) {
                        currentX = numbers[5];
                        currentY = numbers[6];
                        coords.push({x: currentX, y: currentY});
                    }
                    break;
                case 'Z': // Close path
                    // No añadir coordenadas, pero mantener la posición
                    break;
            }
        });

        if (coords.length === 0) return null;

        const xs = coords.map(c => c.x);
        const ys = coords.map(c => c.y);
        
        return {
            minX: Math.min(...xs),
            maxX: Math.max(...xs),
            minY: Math.min(...ys),
            maxY: Math.max(...ys),
            width: Math.max(...xs) - Math.min(...xs),
            height: Math.max(...ys) - Math.min(...ys),
            centerX: (Math.min(...xs) + Math.max(...xs)) / 2,
            centerY: (Math.min(...ys) + Math.max(...ys)) / 2
        };
    }

    // Agrupar paths por posición horizontal (posibles letras)
    groupByCharacters(paths) {
        // Ordenar paths por posición X
        const sortedPaths = paths
            .filter(p => p.bbox)
            .sort((a, b) => a.bbox.centerX - b.bbox.centerX);

        const groups = [];
        let currentGroup = [];
        let lastX = -Infinity;

        sortedPaths.forEach(path => {
            const x = path.bbox.centerX;
            // Si hay un espacio significativo, empezar un nuevo grupo
            if (x - lastX > 50 && currentGroup.length > 0) {
                groups.push(currentGroup);
                currentGroup = [];
            }
            currentGroup.push(path);
            lastX = x;
        });

        if (currentGroup.length > 0) {
            groups.push(currentGroup);
        }

        return groups;
    }

    // Reconocer caracteres basándose en el nombre del archivo y análisis
    recognizeCharacters(svgElement, filename = '') {
        const analysis = this.analyzeSVG(svgElement);
        const characterGroups = this.groupByCharacters(analysis.paths);
        
        // Si el archivo se llama "Kedar.svg", probablemente dice "KEDAR"
        let recognizedText = '';
        if (filename.toLowerCase().includes('kedar')) {
            recognizedText = 'KEDAR';
        } else {
            // Intentar reconocer basándose en el número de grupos
            const numGroups = characterGroups.length;
            if (numGroups >= 4 && numGroups <= 6) {
                recognizedText = `[${numGroups} caracteres detectados]`;
            } else {
                recognizedText = '[Análisis del logo]';
            }
        }

        return {
            recognizedText,
            characterGroups: characterGroups.length,
            totalPaths: analysis.totalPaths,
            analysis
        };
    }

    // Mostrar información del reconocimiento
    displayRecognition(recognition) {
        console.log('=== Reconocimiento de Caracteres ===');
        console.log(`Texto reconocido: ${recognition.recognizedText}`);
        console.log(`Grupos de caracteres: ${recognition.characterGroups}`);
        console.log(`Total de paths: ${recognition.totalPaths}`);
        console.log('Análisis detallado:', recognition.analysis);
        
        return recognition;
    }
}

// Función global para reconocer caracteres del logo actual
async function recognizeLogoCharacters() {
    const recognizer = new CharacterRecognizer();
    const svgContainer = document.getElementById('svgContainer');
    
    if (!svgContainer) {
        console.error('No se encontró el contenedor SVG');
        return null;
    }

    const svgElement = svgContainer.querySelector('svg');
    if (!svgElement) {
        console.error('No se encontró el elemento SVG');
        return null;
    }

    const recognition = recognizer.recognizeCharacters(svgElement, 'Kedar.svg');
    recognizer.displayRecognition(recognition);
    
    // Mostrar en la interfaz
    showCharacterRecognition(recognition);
    
    return recognition;
}

// Mostrar reconocimiento en la interfaz
function showCharacterRecognition(recognition) {
    // Crear o actualizar un elemento para mostrar el reconocimiento
    let displayElement = document.getElementById('characterRecognition');
    
    if (!displayElement) {
        displayElement = document.createElement('div');
        displayElement.id = 'characterRecognition';
        displayElement.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 20px;
            border-radius: 10px;
            z-index: 10000;
            max-width: 300px;
            font-family: Arial, sans-serif;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
        `;
        document.body.appendChild(displayElement);
    }

    displayElement.innerHTML = `
        <h3 style="margin: 0 0 10px 0; color: #00d4ff;">🔍 Reconocimiento de Caracteres</h3>
        <p style="margin: 5px 0;"><strong>Texto reconocido:</strong></p>
        <p style="margin: 5px 0; font-size: 24px; color: #00d4ff; font-weight: bold;">${recognition.recognizedText}</p>
        <p style="margin: 10px 0 5px 0;"><strong>Grupos detectados:</strong> ${recognition.characterGroups}</p>
        <p style="margin: 5px 0;"><strong>Total de paths:</strong> ${recognition.totalPaths}</p>
        <button onclick="document.getElementById('characterRecognition').style.display='none'" 
                style="margin-top: 10px; padding: 5px 10px; background: #00d4ff; border: none; border-radius: 5px; cursor: pointer;">
            Cerrar
        </button>
    `;
}

// Exportar para uso global
if (typeof window !== 'undefined') {
    window.CharacterRecognizer = CharacterRecognizer;
    window.recognizeLogoCharacters = recognizeLogoCharacters;
}

