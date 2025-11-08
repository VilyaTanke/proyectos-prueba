// Referencias a los elementos
const logoContainer = document.getElementById('logoContainer');
const svgContainer = document.getElementById('svgContainer');
const playBtn = document.getElementById('playBtn');
const resetBtn = document.getElementById('resetBtn');

// Estado de la animación
let isAnimating = false;
let currentAnimation = 'flip'; // Animación actual seleccionada
let selectedAnimations = new Set(['flip']); // Animaciones seleccionadas para mezclar
let isMixMode = false; // Modo de mezcla activo

// Propiedades aplicadas desde el panel de propiedades (se mantienen entre animaciones)
let appliedProperties = {
    scale: 1,
    rotation: 0,
    opacity: 1,
    transform: '',
    animationDuration: '',
    animationDelay: '',
    animationIterationCount: '',
    animationTimingFunction: ''
};

// Función para calcular la longitud del path
function getPathLength(element) {
    if (!element) return 1000;
    
    if (element.tagName === 'circle') {
        const r = element.getAttribute('r');
        if (r) return 2 * Math.PI * parseFloat(r);
    } else if (element.tagName === 'path') {
        return element.getTotalLength();
    } else if (element.tagName === 'rect') {
        const width = parseFloat(element.getAttribute('width') || 0);
        const height = parseFloat(element.getAttribute('height') || 0);
        return 2 * (width + height);
    } else if (element.tagName === 'text') {
        // Para elementos de texto, calcular longitud aproximada del stroke
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        const text = element.textContent || '';
        if (!text) return 1000;
        
        const fontSize = parseFloat(element.getAttribute('font-size') || 80);
        const fontFamily = element.getAttribute('font-family') || 'Arial, sans-serif';
        const fontWeight = element.getAttribute('font-weight') || '400';
        const letterSpacing = parseFloat(element.getAttribute('letter-spacing') || 0);
        
        // Configurar contexto con las propiedades del texto
        ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        if (letterSpacing) {
            ctx.letterSpacing = `${letterSpacing}px`;
        }
        
        // Medir el texto
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = fontSize;
        
        // Calcular perímetro aproximado del texto
        // Aproximación: ancho * 2 + alto * 2 (perímetro del rectángulo que contiene el texto)
        // Multiplicamos por un factor para aproximar mejor la longitud del stroke
        const approximateLength = (textWidth * 2.5) + (textHeight * 2);
        
        return approximateLength || 1000;
    }
    return 1000;
}

// Inicializar strokes para animación de delineado
function initializeStrokes() {
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach(element => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            element.style.opacity = '0';
        }
    });
}

// Función para cargar el SVG
async function loadSVGLogo() {
    try {
        console.log('Cargando SVG: Kedar.svg');
        
        // Intentar cargar con XMLHttpRequest (mejor para archivos locales)
        let svgText = null;
        try {
            svgText = await new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open('GET', 'Kedar.svg', true);
                xhr.onreadystatechange = function() {
                    if (xhr.readyState === 4) {
                        if (xhr.status === 0 || xhr.status === 200) {
                            resolve(xhr.responseText);
                        } else {
                            reject(new Error(`HTTP ${xhr.status}`));
                        }
                    }
                };
                xhr.onerror = () => reject(new Error('Network error'));
                xhr.send();
            });
        } catch (xhrError) {
            // Intentar con objeto SVG
            const svgObject = document.getElementById('svgObject');
            if (svgObject && svgObject.contentDocument) {
                const loadedSvg = svgObject.contentDocument.querySelector('svg');
                if (loadedSvg) {
                    svgText = new XMLSerializer().serializeToString(loadedSvg);
                }
            }
        }
        
        if (!svgText) {
            throw new Error('No se pudo cargar el SVG');
        }
        
        // Parsear SVG
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');
        const loadedSvg = svgDoc.querySelector('svg');
        
        if (!loadedSvg) {
            throw new Error('El SVG no tiene un elemento raíz válido');
        }
        
        // Crear nuevo SVG con estructura para animación
        const newSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        newSvg.setAttribute('class', 'logo');
        const originalViewBox = loadedSvg.getAttribute('viewBox') || '0 0 595.28 841.89';
        newSvg.setAttribute('viewBox', originalViewBox);
        newSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        newSvg.setAttribute('id', 'logoSvg');
        newSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        
        // Agregar defs con efectos
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        defs.innerHTML = `
            <linearGradient id="shimmerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
                <stop offset="50%" stop-color="#ffffff" stop-opacity="1"/>
                <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
            <mask id="shimmerMask">
                <rect width="100%" height="100%" fill="url(#shimmerGradient)"/>
            </mask>
            <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
        `;
        newSvg.appendChild(defs);
        
        // Obtener todos los paths del SVG
        const allPaths = loadedSvg.querySelectorAll('path');
        
        if (allPaths.length === 0) {
            throw new Error('No se encontraron paths en el SVG');
        }
        
        // Crear grupos
        const strokeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        strokeGroup.setAttribute('class', 'logo-stroke-group');
        
        const fillGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        fillGroup.setAttribute('class', 'logo-fill-group');
        fillGroup.style.opacity = '0';
        
        const shimmerGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        shimmerGroup.setAttribute('class', 'logo-shimmer-group');
        shimmerGroup.setAttribute('mask', 'url(#shimmerMask)');
        
        // Función auxiliar para detectar si un color es blanco
        function isWhiteColor(color) {
            if (!color || color === 'none' || color === 'transparent') return false;
            
            // Normalizar el color
            const normalizedColor = color.trim().toLowerCase();
            
            // Lista de variaciones de blanco (incluyendo tonos muy claros)
            const whiteColors = [
                '#ffffff', '#fff', '#fefefe', '#fefdfc', '#fefefd', 
                '#fdfdfd', '#fcfcfc', '#fbfbfb', '#fafafa', '#f9f9f9',
                '#fbfcfd', '#fcfdfd', '#fefcfc', '#fefdfd', '#fdfcfd',
                'white', 'rgb(255,255,255)', 'rgba(255,255,255,1)',
                'rgb(254,254,254)', 'rgba(254,254,254,1)',
                'rgb(253,253,253)', 'rgba(253,253,253,1)',
                'rgb(252,252,252)', 'rgba(252,252,252,1)',
                'rgb(251,251,251)', 'rgba(251,251,251,1)'
            ];
            
            if (whiteColors.includes(normalizedColor)) {
                return true;
            }
            
            // Verificar RGB/RGBA
            if (normalizedColor.startsWith('rgb')) {
                const match = normalizedColor.match(/\d+/g);
                if (match && match.length >= 3) {
                    const r = parseInt(match[0]);
                    const g = parseInt(match[1]);
                    const b = parseInt(match[2]);
                    // Considerar blanco si todos los valores RGB son >= 250
                    if (r >= 250 && g >= 250 && b >= 250) {
                        return true;
                    }
                }
            }
            
            // Verificar código hexadecimal (normalizado)
            if (normalizedColor.startsWith('#')) {
                const hex = normalizedColor.replace('#', '');
                if (hex.length === 3) {
                    // Expandir #fff a #ffffff
                    const expanded = hex.split('').map(c => c + c).join('');
                    if (expanded === 'ffffff' || parseInt(expanded, 16) >= 0xFEFEFE) {
                        return true;
                    }
                } else if (hex.length === 6) {
                    // Verificar si es blanco o muy cercano a blanco
                    const r = parseInt(hex.substring(0, 2), 16);
                    const g = parseInt(hex.substring(2, 4), 16);
                    const b = parseInt(hex.substring(4, 6), 16);
                    // Considerar blanco si todos los valores RGB son >= 250
                    // O si la suma de diferencias con 255 es muy pequeña (tonos muy claros)
                    if (r >= 250 && g >= 250 && b >= 250) {
                        return true;
                    }
                    // También considerar blanco si está muy cerca de blanco (diferencia total < 15)
                    const diff = (255 - r) + (255 - g) + (255 - b);
                    if (diff < 15) {
                        return true;
                    }
                }
            }
            
            return false;
        }
        
        // Procesar cada path
        allPaths.forEach((path, index) => {
            const originalFill = path.getAttribute('fill') || '#ffffff';
            
            // Filtrar elementos blancos (fondos blancos y contornos internos)
            if (isWhiteColor(originalFill)) {
                // Saltar elementos blancos - hacerlos transparentes
                return;
            }
            
            // Crear versión stroke para animación
            const strokePath = path.cloneNode(true);
            strokePath.setAttribute('class', 'logo-stroke');
            strokePath.setAttribute('fill', 'none');
            
            // Determinar color del stroke basado en el fill original
            let strokeColor = '#00d4ff'; // Color por defecto para stroke
            if (originalFill && originalFill !== 'none' && originalFill !== 'transparent' && !isWhiteColor(originalFill)) {
                if (originalFill === '#000000' || originalFill === 'black') {
                    strokeColor = '#ffffff';
                } else if (originalFill.startsWith('#')) {
                    strokeColor = originalFill;
                }
            }
            
            strokePath.setAttribute('stroke', strokeColor);
            strokePath.setAttribute('stroke-width', '2.5');
            strokePath.setAttribute('stroke-linecap', 'round');
            strokePath.setAttribute('stroke-linejoin', 'round');
            strokeGroup.appendChild(strokePath);
            
            // Crear versión fill con colores originales (solo si no es blanco)
            const fillPath = path.cloneNode(true);
            fillPath.setAttribute('class', 'logo-fill');
            if (originalFill && originalFill !== 'none' && !isWhiteColor(originalFill)) {
                fillPath.setAttribute('fill', originalFill);
            } else {
                fillPath.setAttribute('fill', 'transparent');
            }
            fillPath.style.opacity = '0';
            fillGroup.appendChild(fillPath);
            
            // Crear versión shimmer
            const shimmerPath = path.cloneNode(true);
            shimmerPath.setAttribute('class', 'logo-shimmer');
            shimmerPath.setAttribute('fill', 'none');
            shimmerPath.setAttribute('stroke', '#ffffff');
            shimmerPath.setAttribute('stroke-width', '4');
            shimmerPath.setAttribute('stroke-linecap', 'round');
            shimmerPath.setAttribute('stroke-linejoin', 'round');
            shimmerGroup.appendChild(shimmerPath);
        });
        
        // Agregar grupos al SVG
        newSvg.appendChild(strokeGroup);
        newSvg.appendChild(shimmerGroup);
        newSvg.appendChild(fillGroup);
        
        // Limpiar y agregar SVG
        svgContainer.innerHTML = '';
        svgContainer.appendChild(newSvg);
        
        console.log(`✅ SVG cargado: ${allPaths.length} paths procesados`);
        
        // Inicializar strokes
        setTimeout(() => {
            initializeStrokes();
            
            // Reconocer caracteres automáticamente después de cargar el SVG
            if (typeof recognizeLogoCharacters === 'function') {
                setTimeout(() => {
                    recognizeLogoCharacters();
                }, 200);
            }
        }, 100);
        
    } catch (error) {
        console.error('Error al cargar el SVG:', error);
        svgContainer.innerHTML = `
            <div style="color: white; text-align: center; padding: 20px;">
                <h3>⚠️ Error de CORS</h3>
                <p>No se puede cargar el SVG desde archivo local.</p>
                <p style="font-size: 14px; margin-top: 15px;">
                    <strong>Soluciones:</strong><br>
                    1. Ejecuta: <code>python start_local_server.py</code><br>
                    &nbsp;&nbsp;&nbsp;Luego abre: <code>http://localhost:8000/index.html</code><br><br>
                    2. O ejecuta: <code>start_local_server.bat</code>
                </p>
            </div>
        `;
    }
}

// Función para aplicar propiedades guardadas
function applySavedProperties() {
    if (logoContainer) {
        // Aplicar transform solo si hay escala o rotación
        if (appliedProperties.scale !== 1 || appliedProperties.rotation !== 0) {
            logoContainer.style.transform = `scale(${appliedProperties.scale}) rotate(${appliedProperties.rotation}deg)`;
        } else if (appliedProperties.transform) {
            logoContainer.style.transform = appliedProperties.transform;
        } else {
            logoContainer.style.transform = '';
        }
        
        // Aplicar opacidad
        if (appliedProperties.opacity !== 1) {
            logoContainer.style.opacity = appliedProperties.opacity;
        } else {
            logoContainer.style.opacity = '';
        }
        
        // Aplicar propiedades de animación si existen
        applyAnimationProperties();
    }
}

// Función para aplicar propiedades de animación (se llama después de agregar clases)
function applyAnimationProperties() {
    if (!logoContainer) return;
    
    // Aplicar propiedades de animación con !important para sobrescribir CSS
    if (appliedProperties.animationDuration && appliedProperties.animationDuration !== '') {
        logoContainer.style.setProperty('animation-duration', appliedProperties.animationDuration, 'important');
    }
    if (appliedProperties.animationDelay && appliedProperties.animationDelay !== '') {
        logoContainer.style.setProperty('animation-delay', appliedProperties.animationDelay, 'important');
    }
    if (appliedProperties.animationIterationCount && appliedProperties.animationIterationCount !== '') {
        logoContainer.style.setProperty('animation-iteration-count', appliedProperties.animationIterationCount, 'important');
    }
    if (appliedProperties.animationTimingFunction && appliedProperties.animationTimingFunction !== '') {
        logoContainer.style.setProperty('animation-timing-function', appliedProperties.animationTimingFunction, 'important');
    }
}

// Función auxiliar para agregar clase de animación y aplicar propiedades automáticamente
function addAnimationClassAndApplyProperties(className) {
    if (logoContainer) {
        logoContainer.classList.add(className);
        // Aplicar propiedades de animación después de agregar la clase
        setTimeout(() => {
            applyAnimationProperties();
            applySavedProperties();
        }, 10);
    }
}

// Función para guardar propiedades aplicadas
function saveAppliedProperties(scale, rotation, opacity, transform, animationDuration, animationDelay, animationIterationCount, animationTimingFunction) {
    if (scale !== undefined) appliedProperties.scale = scale;
    if (rotation !== undefined) appliedProperties.rotation = rotation;
    if (opacity !== undefined) appliedProperties.opacity = opacity;
    if (transform !== undefined) appliedProperties.transform = transform;
    if (animationDuration !== undefined) appliedProperties.animationDuration = animationDuration;
    if (animationDelay !== undefined) appliedProperties.animationDelay = animationDelay;
    if (animationIterationCount !== undefined) appliedProperties.animationIterationCount = animationIterationCount;
    if (animationTimingFunction !== undefined) appliedProperties.animationTimingFunction = animationTimingFunction;
}

// Función para resetear animación
function resetAnimation() {
    // Remover todas las clases de animación
    logoContainer.className = 'logo-container';
    logoContainer.classList.remove('animate-camera', 'animate-flip3d', 'animate-shimmer', 
                                   'animate-reveal', 'animate-rotate', 'animate-pulse', 
                                   'animate-wave', 'animate-bounce', 'animate-zoom', 'animate-glow-anim',
                                   'animate-slide', 'animate-spiral', 'animate-split', 'animate-elastic',
                                   'animate-fade', 'animate-morph', 'animate-glitch', 'animate-matrix',
                                   'animate-stagger', 'animate-timeline', 'animate-spring', 'animate-orbit',
                                   'animate-shuffle', 'animate-ripple', 'animate-particles', 'animate-flipX',
                                   'animate-flipY', 'animate-scaleIn', 'animate-rotate3D', 'animate-particleForm');
    logoContainer.style.animation = '';
    
    // NO resetear transform, opacity y otras propiedades - se mantienen de las propiedades aplicadas
    // En su lugar, aplicar las propiedades guardadas
    applySavedProperties();
    
    // Resetear strokes
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach(element => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            element.style.opacity = '0';
            element.style.transition = '';
            element.style.transform = '';
            element.style.filter = '';
            element.classList.remove('particle-element');
        }
    });
    
    // Resetear fills
    const fillElements = document.querySelectorAll('.logo-fill');
    fillElements.forEach(element => {
        if (element) {
            element.style.opacity = '0';
            element.style.transition = '';
            element.style.transform = '';
            element.style.filter = '';
            element.classList.remove('particle-element');
        }
    });
    
    // Ocultar fill group
    const fillGroup = document.querySelector('.logo-fill-group');
    if (fillGroup) {
        fillGroup.style.opacity = '0';
    }
    
    // Resetear shimmer
    const shimmerElements = document.querySelectorAll('.logo-shimmer');
    shimmerElements.forEach(element => {
        if (element) {
            element.style.opacity = '0';
            element.style.animation = '';
        }
    });
    
    isAnimating = false;
}

// Función para animación completa estilo VideoBolt
function playVideoBoltAnimation() {
    if (isAnimating) return;
    
    resetAnimation();
    isAnimating = true;
    
    // Paso 1: Animación de cámara 3D (recorrido desde abajo)
    logoContainer.classList.add('animate-camera');
    // Aplicar propiedades de animación después de agregar la clase
    setTimeout(() => {
        applyAnimationProperties();
        applySavedProperties(); // Aplicar también transform y opacity
    }, 10);
    
    // Paso 2: Delineado progresivo
    setTimeout(() => {
        const strokeElements = document.querySelectorAll('.logo-stroke');
        strokeElements.forEach((element, index) => {
            if (element) {
                const length = getPathLength(element);
                element.style.strokeDasharray = length;
                element.style.strokeDashoffset = length;
                
                setTimeout(() => {
                    element.style.transition = 'stroke-dashoffset 2s ease-out, opacity 0.5s ease-out';
                    element.style.strokeDashoffset = '0';
                    element.style.opacity = '1';
                }, index * 50);
            }
        });
    }, 500);
    
    // Paso 3: Volteo 3D
    setTimeout(() => {
        logoContainer.classList.remove('animate-camera');
        logoContainer.classList.add('animate-flip3d');
        // Aplicar propiedades de animación después de agregar la clase
        setTimeout(() => {
            applyAnimationProperties();
        }, 10);
    }, 3000);
    
    // Paso 4: Brillos que recorren el contorno
    setTimeout(() => {
        logoContainer.classList.add('animate-shimmer');
        const shimmerElements = document.querySelectorAll('.logo-shimmer');
        shimmerElements.forEach((element, index) => {
            if (element) {
                setTimeout(() => {
                    element.style.animation = 'shimmer 2s ease-in-out forwards';
                }, index * 30);
            }
        });
    }, 3500);
    
    // Paso 5: Mostrar logo completo con colores originales
    setTimeout(() => {
        logoContainer.classList.remove('animate-flip3d');
        logoContainer.classList.remove('animate-shimmer');
        
        // Ocultar strokes
        const strokeElements = document.querySelectorAll('.logo-stroke');
        strokeElements.forEach(element => {
            if (element) {
                element.style.transition = 'opacity 0.8s ease-out';
                element.style.opacity = '0';
            }
        });
        
        // Mostrar logo con colores originales
        const fillGroup = document.querySelector('.logo-fill-group');
        if (fillGroup) {
            fillGroup.style.transition = 'opacity 1.5s ease-in-out';
            fillGroup.style.opacity = '1';
            
            const fillElements = document.querySelectorAll('.logo-fill');
            fillElements.forEach((element, index) => {
                if (element) {
                    setTimeout(() => {
                        element.style.transition = 'opacity 0.8s ease-in-out';
                        element.style.opacity = '1';
                    }, index * 20);
                }
            });
        }
        
        isAnimating = false;
    }, 6000);
}

// Función para animación Reveal
function playRevealAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-reveal');
    // Aplicar propiedades de animación después de agregar la clase
    setTimeout(() => {
        applyAnimationProperties();
        applySavedProperties();
    }, 10);
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 40);
        }
    });
    
    // Mostrar fill group al final (sin pausa, de forma fluida)
    const totalStrokes = strokeElements.length;
    const maxDelay = totalStrokes * 40;
    const animationDuration = 1500;
    const totalTime = maxDelay + animationDuration;
    
    setTimeout(() => {
        showFillGroup();
        // Permitir que la animación continúe sin interrupciones
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }, totalTime);
}

// Función para animación Rotate
function playRotateAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-rotate');
    // Aplicar propiedades de animación después de agregar la clase
    setTimeout(() => {
        applyAnimationProperties();
        applySavedProperties();
    }, 10);
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 30);
        }
    });
    
    // Mostrar fill group al final (sin pausa, de forma fluida)
    const totalStrokes = strokeElements.length;
    const maxDelay = totalStrokes * 40;
    const animationDuration = 1500;
    const totalTime = maxDelay + animationDuration;
    
    setTimeout(() => {
        showFillGroup();
        // Permitir que la animación continúe sin interrupciones
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }, totalTime);
}

// Función para animación Pulse
function playPulseAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Mostrar logo primero
    showFillGroup();
    
    // Aplicar animación inmediatamente (sin pausa)
    logoContainer.classList.add('animate-pulse');
    // Aplicar propiedades de animación después de agregar la clase
    setTimeout(() => {
        applyAnimationProperties();
        applySavedProperties();
    }, 10);
    // Las animaciones infinitas no necesitan isAnimating = false
    setTimeout(() => {
        isAnimating = false;
    }, 100);
}

// Función para animación Wave
function playWaveAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Mostrar logo primero
    showFillGroup();
    
    // Aplicar animación inmediatamente (sin pausa)
    logoContainer.classList.add('animate-wave');
    // Aplicar propiedades de animación después de agregar la clase
    setTimeout(() => {
        applyAnimationProperties();
        applySavedProperties();
    }, 10);
    // Las animaciones infinitas no necesitan isAnimating = false
    setTimeout(() => {
        isAnimating = false;
    }, 100);
}

// Función para animación Bounce
function playBounceAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Mostrar logo primero
    showFillGroup();
    
    // Aplicar animación inmediatamente (sin pausa)
    logoContainer.classList.add('animate-bounce');
    // Aplicar propiedades de animación después de agregar la clase
    setTimeout(() => {
        applyAnimationProperties();
        applySavedProperties();
    }, 10);
    // Las animaciones infinitas no necesitan isAnimating = false
    setTimeout(() => {
        isAnimating = false;
    }, 100);
}

// Función para animación Zoom
function playZoomAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-zoom');
    // Aplicar propiedades de animación después de agregar la clase
    setTimeout(() => {
        applyAnimationProperties();
        applySavedProperties();
    }, 10);
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.2s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 30);
        }
    });
    
    // Mostrar fill group al final (sin pausa, de forma fluida)
    const totalStrokes = strokeElements.length;
    const maxDelay = totalStrokes * 30;
    const animationDuration = 1200;
    const totalTime = maxDelay + animationDuration;
    
    setTimeout(() => {
        showFillGroup();
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }, totalTime);
}

// Función para animación Glow
function playGlowAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Mostrar logo primero
    showFillGroup();
    
    // Aplicar animación inmediatamente (sin pausa)
    logoContainer.classList.add('animate-glow-anim');
    // Aplicar propiedades de animación después de agregar la clase
    setTimeout(() => {
        applyAnimationProperties();
        applySavedProperties();
    }, 10);
    setTimeout(() => {
        isAnimating = false;
    }, 100);
}

// Función para animación Slide In
function playSlideAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-slide');
    // Aplicar propiedades de animación después de agregar la clase
    setTimeout(() => {
        applyAnimationProperties();
        applySavedProperties();
    }, 10);
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 35);
        }
    });
    
    // Mostrar fill group al final (sin pausa, de forma fluida)
    const totalStrokes = strokeElements.length;
    const maxDelay = totalStrokes * 40;
    const animationDuration = 1500;
    const totalTime = maxDelay + animationDuration;
    
    setTimeout(() => {
        showFillGroup();
        // Permitir que la animación continúe sin interrupciones
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }, totalTime);
}

// Función para animación Spiral
function playSpiralAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-spiral');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 25);
        }
    });
    
    // Mostrar fill group al final (sin pausa, de forma fluida)
    const totalStrokes = strokeElements.length;
    const maxDelay = totalStrokes * 25;
    const animationDuration = 1500;
    const totalTime = maxDelay + animationDuration;
    
    setTimeout(() => {
        showFillGroup();
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }, totalTime);
}

// Función para animación Split Reveal
function playSplitAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-split');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 30);
        }
    });
    
    // Mostrar fill group al final (sin pausa, de forma fluida)
    const totalStrokes = strokeElements.length;
    const maxDelay = totalStrokes * 40;
    const animationDuration = 1500;
    const totalTime = maxDelay + animationDuration;
    
    setTimeout(() => {
        showFillGroup();
        // Permitir que la animación continúe sin interrupciones
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }, totalTime);
}

// Función para animación Elastic
function playElasticAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Mostrar logo primero
    showFillGroup();
    
    // Aplicar animación inmediatamente (sin pausa)
    logoContainer.classList.add('animate-elastic');
    setTimeout(() => {
        isAnimating = false;
    }, 1600);
}

// Función para animación Fade Scale
function playFadeAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-fade');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 30);
        }
    });
    
    // Mostrar fill group al final (sin pausa, de forma fluida)
    const totalStrokes = strokeElements.length;
    const maxDelay = totalStrokes * 40;
    const animationDuration = 1500;
    const totalTime = maxDelay + animationDuration;
    
    setTimeout(() => {
        showFillGroup();
        // Permitir que la animación continúe sin interrupciones
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }, totalTime);
}

// Función para animación Morph
function playMorphAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-morph');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 20);
        }
    });
    
    // Mostrar fill group al final
    setTimeout(() => {
        showFillGroup();
        isAnimating = false;
    }, 3000);
}

// Función para animación Glitch
function playGlitchAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Mostrar logo primero
    showFillGroup();
    
    // Aplicar animación después de mostrar el logo
    setTimeout(() => {
        logoContainer.classList.add('animate-glitch');
        
        setTimeout(() => {
            logoContainer.classList.remove('animate-glitch');
            isAnimating = false;
        }, 1500);
    }, 500);
}

// Función para animación Matrix
function playMatrixAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-matrix');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.2s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 15);
        }
    });
    
    // Mostrar fill group al final (sin pausa, de forma fluida)
    const totalStrokes = strokeElements.length;
    const maxDelay = totalStrokes * 40;
    const animationDuration = 1500;
    const totalTime = maxDelay + animationDuration;
    
    setTimeout(() => {
        showFillGroup();
        // Permitir que la animación continúe sin interrupciones
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }, totalTime);
}

// Función para animación Stagger (escalonada)
function playStaggerAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-stagger');
    
    // Delineado progresivo simultáneo con stagger
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 80); // Stagger más pronunciado
        }
    });
    
    // Mostrar fill group al final
    setTimeout(() => {
        showFillGroup();
        isAnimating = false;
    }, Math.max(2000, strokeElements.length * 80 + 500));
}

// Función para animación Timeline (secuencia)
function playTimelineAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-timeline');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 25);
        }
    });
    
    // Mostrar fill group al final
    setTimeout(() => {
        showFillGroup();
        isAnimating = false;
    }, 3000);
}

// Función para animación Spring (elástico avanzado)
function playSpringAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Mostrar logo primero
    showFillGroup();
    
    // Aplicar animación después de mostrar el logo
    setTimeout(() => {
        logoContainer.classList.add('animate-spring');
        
        setTimeout(() => {
            isAnimating = false;
        }, 2000);
    }, 500);
}

// Función para animación Orbit (rotación orbital)
function playOrbitAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-orbit');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 20);
        }
    });
    
    // Mostrar fill group al final
    setTimeout(() => {
        showFillGroup();
        isAnimating = false;
    }, 4000);
}

// Función para animación Shuffle (mezcla)
function playShuffleAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Mostrar logo primero
    showFillGroup();
    
    // Aplicar animación después de mostrar el logo
    setTimeout(() => {
        logoContainer.classList.add('animate-shuffle');
        isAnimating = false;
    }, 500);
}

// Función para animación Ripple (ondas)
function playRippleAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Mostrar logo primero
    showFillGroup();
    
    // Aplicar animación después de mostrar el logo
    setTimeout(() => {
        logoContainer.classList.add('animate-ripple');
        isAnimating = false;
    }, 500);
}

// Función para animación Particles (partículas)
function playParticlesAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Mostrar logo primero
    showFillGroup();
    
    // Aplicar animación después de mostrar el logo
    setTimeout(() => {
        logoContainer.classList.add('animate-particles');
        isAnimating = false;
    }, 500);
}

// Función para animación Flip X (volteo horizontal)
function playFlipXAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-flipX');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 30);
        }
    });
    
    // Mostrar fill group al final (sin pausa, de forma fluida)
    const totalStrokes = strokeElements.length;
    const maxDelay = totalStrokes * 40;
    const animationDuration = 1500;
    const totalTime = maxDelay + animationDuration;
    
    setTimeout(() => {
        showFillGroup();
        // Permitir que la animación continúe sin interrupciones
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }, totalTime);
}

// Función para animación Flip Y (volteo vertical)
function playFlipYAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-flipY');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 30);
        }
    });
    
    // Mostrar fill group al final (sin pausa, de forma fluida)
    const totalStrokes = strokeElements.length;
    const maxDelay = totalStrokes * 40;
    const animationDuration = 1500;
    const totalTime = maxDelay + animationDuration;
    
    setTimeout(() => {
        showFillGroup();
        // Permitir que la animación continúe sin interrupciones
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }, totalTime);
}

// Función para animación Scale In (escala desde centro)
function playScaleInAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-scaleIn');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.2s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 30);
        }
    });
    
    // Mostrar fill group al final
    setTimeout(() => {
        showFillGroup();
        isAnimating = false;
    }, 1500);
}

// Función para animación Rotate 3D (rotación 3D avanzada)
function playRotate3DAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación inmediatamente
    logoContainer.classList.add('animate-rotate3D');
    
    // Delineado progresivo simultáneo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 20);
        }
    });
    
    // Mostrar fill group al final
    setTimeout(() => {
        showFillGroup();
        isAnimating = false;
    }, 3000);
}

// Función para animación Particle Form (formación desde partículas)
function playParticleFormAnimation() {
    if (isAnimating) return;
    resetAnimation();
    isAnimating = true;
    
    // Iniciar animación del contenedor
    logoContainer.classList.add('animate-particleForm');
    
    // Obtener todos los elementos del logo (strokes y fills)
    const allElements = document.querySelectorAll('.logo-stroke, .logo-fill');
    const totalElements = allElements.length;
    
    // Configurar cada elemento como partícula
    allElements.forEach((element, index) => {
        if (element) {
            // Posición aleatoria inicial para cada partícula
            const angle = (Math.PI * 2 * index) / totalElements;
            const distance = 200 + Math.random() * 150; // Distancia aleatoria entre 200-350px
            const randomX = (Math.random() - 0.5) * 400; // -200 a 200px
            const randomY = (Math.random() - 0.5) * 400; // -200 a 200px
            const particleX = Math.cos(angle) * distance + randomX;
            const particleY = Math.sin(angle) * distance + randomY;
            
            // Escala y rotación aleatorias iniciales
            const initialScale = 0.1 + Math.random() * 0.2; // 0.1 a 0.3
            const initialRotate = Math.random() * 360; // 0 a 360 grados
            
            // Delay aleatorio para efecto más natural
            const delay = Math.random() * 0.5; // 0 a 0.5 segundos
            
            // Aplicar clase y estilos iniciales
            element.classList.add('particle-element');
            element.style.opacity = '0';
            element.style.filter = 'blur(10px)';
            element.style.transform = `translate3d(${particleX}px, ${particleY}px, 0) scale(${initialScale}) rotate(${initialRotate}deg)`;
            element.style.transition = 'none';
            
            // Animar hacia la posición final después del delay
            setTimeout(() => {
                element.style.transition = 'transform 2.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 2.5s cubic-bezier(0.34, 1.56, 0.64, 1), filter 2.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
                element.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
                element.style.opacity = '1';
                element.style.filter = 'blur(0px)';
            }, delay * 1000);
        }
    });
    
    // Mostrar fill group al final
    setTimeout(() => {
        showFillGroup();
        // Remover clase de partícula
        allElements.forEach(element => {
            if (element) {
                element.classList.remove('particle-element');
            }
        });
        isAnimating = false;
    }, 3500);
}

// Función auxiliar para mostrar el fill group
function showFillGroup() {
    const fillGroup = document.querySelector('.logo-fill-group');
    if (fillGroup) {
        fillGroup.style.transition = 'opacity 1s ease-in-out';
        fillGroup.style.opacity = '1';
        
        const fillElements = document.querySelectorAll('.logo-fill');
        fillElements.forEach((element, index) => {
            if (element) {
                setTimeout(() => {
                    element.style.transition = 'opacity 0.8s ease-in-out';
                    element.style.opacity = '1';
                }, index * 15);
            }
        });
    }
}

// Función para reproducir la animación seleccionada
function playSelectedAnimation() {
    switch(currentAnimation) {
        case 'flip':
            playVideoBoltAnimation();
            break;
        case 'reveal':
            playRevealAnimation();
            break;
        case 'rotate':
            playRotateAnimation();
            break;
        case 'pulse':
            playPulseAnimation();
            break;
        case 'wave':
            playWaveAnimation();
            break;
        case 'bounce':
            playBounceAnimation();
            break;
        case 'zoom':
            playZoomAnimation();
            break;
        case 'glow':
            playGlowAnimation();
            break;
        case 'slide':
            playSlideAnimation();
            break;
        case 'spiral':
            playSpiralAnimation();
            break;
        case 'split':
            playSplitAnimation();
            break;
        case 'elastic':
            playElasticAnimation();
            break;
        case 'fade':
            playFadeAnimation();
            break;
        case 'morph':
            playMorphAnimation();
            break;
        case 'glitch':
            playGlitchAnimation();
            break;
        case 'matrix':
            playMatrixAnimation();
            break;
        case 'stagger':
            playStaggerAnimation();
            break;
        case 'timeline':
            playTimelineAnimation();
            break;
        case 'spring':
            playSpringAnimation();
            break;
        case 'orbit':
            playOrbitAnimation();
            break;
        case 'shuffle':
            playShuffleAnimation();
            break;
        case 'ripple':
            playRippleAnimation();
            break;
        case 'particles':
            playParticlesAnimation();
            break;
        case 'flipX':
            playFlipXAnimation();
            break;
        case 'flipY':
            playFlipYAnimation();
            break;
        case 'scaleIn':
            playScaleInAnimation();
            break;
        case 'rotate3D':
            playRotate3DAnimation();
            break;
        case 'particleForm':
            playParticleFormAnimation();
            break;
        default:
            playVideoBoltAnimation();
    }
}

// Event listeners
playBtn.addEventListener('click', () => {
    playSelectedAnimation();
});

resetBtn.addEventListener('click', () => {
    resetAnimation();
});

// Función para mezclar animaciones seleccionadas
function playMixedAnimations() {
    if (isAnimating) return;
    if (selectedAnimations.size === 0) {
        alert('Por favor selecciona al menos una animación');
        return;
    }
    
    resetAnimation();
    isAnimating = true;
    
    const animations = Array.from(selectedAnimations);
    const animationFunctions = {
        'flip': () => playVideoBoltAnimation(),
        'reveal': () => playRevealAnimation(),
        'rotate': () => playRotateAnimation(),
        'pulse': () => playPulseAnimation(),
        'wave': () => playWaveAnimation(),
        'bounce': () => playBounceAnimation(),
        'zoom': () => playZoomAnimation(),
        'glow': () => playGlowAnimation(),
        'slide': () => playSlideAnimation(),
        'spiral': () => playSpiralAnimation(),
        'split': () => playSplitAnimation(),
        'elastic': () => playElasticAnimation(),
        'fade': () => playFadeAnimation(),
        'morph': () => playMorphAnimation(),
        'glitch': () => playGlitchAnimation(),
        'matrix': () => playMatrixAnimation(),
        'stagger': () => playStaggerAnimation(),
        'timeline': () => playTimelineAnimation(),
        'spring': () => playSpringAnimation(),
        'orbit': () => playOrbitAnimation(),
        'shuffle': () => playShuffleAnimation(),
        'ripple': () => playRippleAnimation(),
        'particles': () => playParticlesAnimation(),
        'flipX': () => playFlipXAnimation(),
        'flipY': () => playFlipYAnimation(),
        'scaleIn': () => playScaleInAnimation(),
        'rotate3D': () => playRotate3DAnimation(),
        'particleForm': () => playParticleFormAnimation()
    };
    
    // Si solo hay una animación, ejecutarla normalmente
    if (animations.length === 1) {
        const anim = animations[0];
        if (animationFunctions[anim]) {
            animationFunctions[anim]();
        }
        return;
    }
    
    // Mezclar múltiples animaciones
    // Primero mostrar el logo con delineado progresivo
    const strokeElements = document.querySelectorAll('.logo-stroke');
    strokeElements.forEach((element, index) => {
        if (element) {
            const length = getPathLength(element);
            element.style.strokeDasharray = length;
            element.style.strokeDashoffset = length;
            
            setTimeout(() => {
                element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                element.style.strokeDashoffset = '0';
                element.style.opacity = '1';
            }, index * 30);
        }
    });
    
    // Mostrar fill group después del delineado
    setTimeout(() => {
        showFillGroup();
        
        // Ocultar strokes
        setTimeout(() => {
            strokeElements.forEach(element => {
                if (element) {
                    element.style.transition = 'opacity 0.5s ease-out';
                    element.style.opacity = '0';
                }
            });
        }, 500);
    }, 2000);
    
    // Separar animaciones en temporales e infinitas
    const temporalAnims = animations.filter(a => ['flip', 'reveal', 'rotate', 'zoom', 'slide', 'spiral', 'split', 'elastic', 'fade', 'morph', 'glitch', 'matrix', 'stagger', 'timeline', 'spring', 'orbit', 'flipX', 'flipY', 'scaleIn', 'rotate3D', 'particleForm'].includes(a));
    const infiniteAnims = animations.filter(a => ['pulse', 'wave', 'bounce', 'glow', 'shuffle', 'ripple', 'particles'].includes(a));
    
    // Aplicar animaciones temporales en secuencia
    temporalAnims.forEach((anim, index) => {
        setTimeout(() => {
            switch(anim) {
                case 'flip':
                    logoContainer.classList.add('animate-flip3d');
                    setTimeout(() => logoContainer.classList.remove('animate-flip3d'), 2000);
                    break;
                case 'reveal':
                    logoContainer.classList.add('animate-reveal');
                    setTimeout(() => logoContainer.classList.remove('animate-reveal'), 2000);
                    break;
                case 'rotate':
                    logoContainer.classList.add('animate-rotate');
                    setTimeout(() => logoContainer.classList.remove('animate-rotate'), 2000);
                    break;
                case 'zoom':
                    logoContainer.classList.add('animate-zoom');
                    setTimeout(() => logoContainer.classList.remove('animate-zoom'), 1500);
                    break;
                case 'slide':
                    logoContainer.classList.add('animate-slide');
                    setTimeout(() => logoContainer.classList.remove('animate-slide'), 2000);
                    break;
                case 'spiral':
                    logoContainer.classList.add('animate-spiral');
                    setTimeout(() => logoContainer.classList.remove('animate-spiral'), 2500);
                    break;
                case 'split':
                    logoContainer.classList.add('animate-split');
                    setTimeout(() => logoContainer.classList.remove('animate-split'), 2000);
                    break;
                case 'elastic':
                    logoContainer.classList.add('animate-elastic');
                    setTimeout(() => logoContainer.classList.remove('animate-elastic'), 1500);
                    break;
                case 'fade':
                    logoContainer.classList.add('animate-fade');
                    setTimeout(() => logoContainer.classList.remove('animate-fade'), 2000);
                    break;
                case 'morph':
                    logoContainer.classList.add('animate-morph');
                    setTimeout(() => logoContainer.classList.remove('animate-morph'), 3000);
                    break;
                case 'glitch':
                    logoContainer.classList.add('animate-glitch');
                    setTimeout(() => logoContainer.classList.remove('animate-glitch'), 1500);
                    break;
                case 'matrix':
                    logoContainer.classList.add('animate-matrix');
                    setTimeout(() => logoContainer.classList.remove('animate-matrix'), 2000);
                    break;
                case 'stagger':
                    logoContainer.classList.add('animate-stagger');
                    setTimeout(() => logoContainer.classList.remove('animate-stagger'), 2000);
                    break;
                case 'timeline':
                    logoContainer.classList.add('animate-timeline');
                    setTimeout(() => logoContainer.classList.remove('animate-timeline'), 3000);
                    break;
                case 'spring':
                    logoContainer.classList.add('animate-spring');
                    setTimeout(() => logoContainer.classList.remove('animate-spring'), 2000);
                    break;
                case 'orbit':
                    logoContainer.classList.add('animate-orbit');
                    setTimeout(() => logoContainer.classList.remove('animate-orbit'), 4000);
                    break;
                case 'flipX':
                    logoContainer.classList.add('animate-flipX');
                    setTimeout(() => logoContainer.classList.remove('animate-flipX'), 2000);
                    break;
                case 'flipY':
                    logoContainer.classList.add('animate-flipY');
                    setTimeout(() => logoContainer.classList.remove('animate-flipY'), 2000);
                    break;
                case 'scaleIn':
                    logoContainer.classList.add('animate-scaleIn');
                    setTimeout(() => logoContainer.classList.remove('animate-scaleIn'), 1500);
                    break;
                case 'rotate3D':
                    logoContainer.classList.add('animate-rotate3D');
                    setTimeout(() => logoContainer.classList.remove('animate-rotate3D'), 3000);
                    break;
                case 'particleForm':
                    logoContainer.classList.add('animate-particleForm');
                    setTimeout(() => logoContainer.classList.remove('animate-particleForm'), 3000);
                    break;
            }
        }, 2500 + (index * 2500));
    });
    
    // Aplicar animaciones infinitas simultáneamente después de las temporales
    setTimeout(() => {
        infiniteAnims.forEach(anim => {
            switch(anim) {
                case 'pulse':
                    logoContainer.classList.add('animate-pulse');
                    break;
                case 'wave':
                    logoContainer.classList.add('animate-wave');
                    break;
                case 'bounce':
                    logoContainer.classList.add('animate-bounce');
                    break;
                case 'glow':
                    logoContainer.classList.add('animate-glow-anim');
                    break;
                case 'shuffle':
                    logoContainer.classList.add('animate-shuffle');
                    break;
                case 'ripple':
                    logoContainer.classList.add('animate-ripple');
                    break;
                case 'particles':
                    logoContainer.classList.add('animate-particles');
                    break;
            }
        });
    }, 2500 + (temporalAnims.length * 2500));
    
    // Desactivar animaciones infinitas después de un tiempo
    const totalDuration = 2500 + (temporalAnims.length * 2500) + 5000;
    setTimeout(() => {
        logoContainer.classList.remove('animate-pulse', 'animate-wave', 'animate-bounce', 'animate-glow-anim', 
                                       'animate-shuffle', 'animate-ripple', 'animate-particles');
        isAnimating = false;
    }, totalDuration);
}

// Función para cambiar entre modo simple y modo mezcla
function switchMode(mode) {
    isMixMode = mode === 'mix';
    const mixControls = document.getElementById('mixControls');
    const animCards = document.querySelectorAll('.anim-card');
    
    if (isMixMode) {
        mixControls.style.display = 'block';
        // Permitir selección múltiple
        animCards.forEach(card => {
            const anim = card.getAttribute('data-animation');
            if (selectedAnimations.has(anim)) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });
    } else {
        mixControls.style.display = 'none';
        // Selección única
        animCards.forEach(card => {
            card.classList.remove('active');
            if (card.getAttribute('data-animation') === currentAnimation) {
                card.classList.add('active');
            }
        });
    }
}

// Función para filtrar animaciones por categoría
function filterByCategory(category) {
    const cards = document.querySelectorAll('.anim-card');
    cards.forEach(card => {
        if (category === 'all' || card.getAttribute('data-category') === category) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
}

// Función para buscar animaciones
function searchAnimations(searchTerm) {
    const cards = document.querySelectorAll('.anim-card');
    const term = searchTerm.toLowerCase().trim();
    
    cards.forEach(card => {
        const name = card.querySelector('.anim-name').textContent.toLowerCase();
        const desc = card.querySelector('.anim-desc').textContent.toLowerCase();
        const tags = card.getAttribute('data-tags').toLowerCase();
        const category = card.getAttribute('data-category');
        
        // Verificar si coincide con búsqueda
        const matchesSearch = term === '' || name.includes(term) || desc.includes(term) || tags.includes(term);
        
        // Verificar categoría activa
        const activeCategory = document.querySelector('.category-btn.active')?.getAttribute('data-category') || 'all';
        const matchesCategory = activeCategory === 'all' || category === activeCategory;
        
        if (matchesSearch && matchesCategory) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
}

// Event listeners para botones de selección de animación (se inicializan después de cargar el DOM)
function initializeAnimationButtons() {
    const animCards = document.querySelectorAll('.anim-card');
    const singleModeBtn = document.getElementById('singleModeBtn');
    const mixModeBtn = document.getElementById('mixModeBtn');
    const mixBtn = document.getElementById('mixBtn');
    const searchInput = document.getElementById('searchInput');
    const categoryBtns = document.querySelectorAll('.category-btn');
    
    // Event listeners para modo simple/mezcla
    singleModeBtn.addEventListener('click', () => {
        singleModeBtn.classList.add('active');
        mixModeBtn.classList.remove('active');
        switchMode('single');
    });
    
    mixModeBtn.addEventListener('click', () => {
        mixModeBtn.classList.add('active');
        singleModeBtn.classList.remove('active');
        switchMode('mix');
    });
    
    // Event listener para botón de mezclar
    mixBtn.addEventListener('click', () => {
        playMixedAnimations();
    });
    
    // Event listener para búsqueda
    searchInput.addEventListener('input', (e) => {
        searchAnimations(e.target.value);
    });
    
    // Event listeners para filtros de categoría
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const category = btn.getAttribute('data-category');
            filterByCategory(category);
            // Aplicar búsqueda también
            if (searchInput.value) {
                searchAnimations(searchInput.value);
            }
        });
    });
    
    // Event listeners para tarjetas de animación
    animCards.forEach(card => {
        card.addEventListener('click', () => {
            const anim = card.getAttribute('data-animation');
            
            if (isMixMode) {
                // Modo mezcla: selección múltiple
                if (selectedAnimations.has(anim)) {
                    selectedAnimations.delete(anim);
                    card.classList.remove('active');
                } else {
                    selectedAnimations.add(anim);
                    card.classList.add('active');
                }
                
                // Actualizar texto del botón
                if (selectedAnimations.size > 0) {
                    mixBtn.textContent = `Mezclar ${selectedAnimations.size} Animación(es)`;
                } else {
                    mixBtn.textContent = 'Mezclar Animaciones Seleccionadas';
                }
            } else {
                // Modo simple: selección única
                animCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                currentAnimation = anim;
            }
        });
    });
}

// Inicializar al cargar
window.addEventListener('load', async () => {
    // Inicializar botones de animación
    initializeAnimationButtons();
    
    const svgObject = document.getElementById('svgObject');
    if (svgObject) {
        svgObject.addEventListener('load', async () => {
            await loadSVGLogo();
            setTimeout(() => {
                playSelectedAnimation();
            }, 500);
        });
        
        if (svgObject.contentDocument) {
            await loadSVGLogo();
            setTimeout(() => {
                playSelectedAnimation();
            }, 500);
        } else {
            setTimeout(async () => {
                await loadSVGLogo();
                setTimeout(() => {
                    playSelectedAnimation();
                }, 500);
            }, 100);
        }
    } else {
        await loadSVGLogo();
        setTimeout(() => {
            playSelectedAnimation();
        }, 500);
    }
});

// Efecto hover
logoContainer.addEventListener('mouseenter', () => {
    if (!isAnimating) {
        const shimmerElements = document.querySelectorAll('.logo-shimmer');
        shimmerElements.forEach((element, index) => {
            if (element) {
                setTimeout(() => {
                    element.style.animation = 'shimmer 2s ease-in-out forwards';
                }, index * 30);
            }
        });
    }
});
