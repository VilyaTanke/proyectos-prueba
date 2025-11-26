export class SVGManager {
    constructor(containerId, svgObjectId) {
        this.container = document.getElementById(containerId);
        this.svgObject = document.getElementById(svgObjectId);
    }

    getPathLength(element) {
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
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            const text = element.textContent || '';
            if (!text) return 1000;

            const fontSize = parseFloat(element.getAttribute('font-size') || 80);
            const fontFamily = element.getAttribute('font-family') || 'Arial, sans-serif';
            const fontWeight = element.getAttribute('font-weight') || '400';
            const letterSpacing = parseFloat(element.getAttribute('letter-spacing') || 0);

            ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
            if (letterSpacing) {
                ctx.letterSpacing = `${letterSpacing}px`;
            }

            const metrics = ctx.measureText(text);
            const textWidth = metrics.width;
            const textHeight = fontSize;

            const approximateLength = (textWidth * 2.5) + (textHeight * 2);

            return approximateLength || 1000;
        }
        return 1000;
    }

    initializeStrokes() {
        const strokeElements = document.querySelectorAll('.logo-stroke');
        strokeElements.forEach(element => {
            if (element) {
                const length = this.getPathLength(element);
                element.style.strokeDasharray = length;
                element.style.strokeDashoffset = length;
                element.style.opacity = '0';
            }
        });
    }

    async loadSVGLogo(svgUrl = 'Kedar.svg') {
        try {
            console.log(`Cargando SVG: ${svgUrl}`);

            let svgText = null;
            try {
                svgText = await new Promise((resolve, reject) => {
                    const xhr = new XMLHttpRequest();
                    xhr.open('GET', svgUrl, true);
                    xhr.onreadystatechange = function () {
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
                if (this.svgObject && this.svgObject.contentDocument) {
                    const loadedSvg = this.svgObject.contentDocument.querySelector('svg');
                    if (loadedSvg) {
                        svgText = new XMLSerializer().serializeToString(loadedSvg);
                    }
                }
            }

            if (!svgText) {
                throw new Error('No se pudo cargar el SVG');
            }

            const parser = new DOMParser();
            const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');
            const loadedSvg = svgDoc.querySelector('svg');

            if (!loadedSvg) {
                throw new Error('El SVG no tiene un elemento raíz válido');
            }

            const newSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            newSvg.setAttribute('class', 'logo');
            const originalViewBox = loadedSvg.getAttribute('viewBox') || '0 0 595.28 841.89';
            newSvg.setAttribute('viewBox', originalViewBox);
            newSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            newSvg.setAttribute('id', 'logoSvg');
            newSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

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

            const allPaths = loadedSvg.querySelectorAll('path');

            if (allPaths.length === 0) {
                throw new Error('No se encontraron paths en el SVG');
            }

            const strokeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            strokeGroup.setAttribute('class', 'logo-stroke-group');

            const fillGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            fillGroup.setAttribute('class', 'logo-fill-group');
            fillGroup.style.opacity = '0';

            const shimmerGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            shimmerGroup.setAttribute('class', 'logo-shimmer-group');
            shimmerGroup.setAttribute('mask', 'url(#shimmerMask)');

            const isWhiteColor = (color) => {
                if (!color || color === 'none' || color === 'transparent') return false;
                const normalizedColor = color.trim().toLowerCase();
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

                if (whiteColors.includes(normalizedColor)) return true;

                if (normalizedColor.startsWith('rgb')) {
                    const match = normalizedColor.match(/\d+/g);
                    if (match && match.length >= 3) {
                        const r = parseInt(match[0]);
                        const g = parseInt(match[1]);
                        const b = parseInt(match[2]);
                        if (r >= 250 && g >= 250 && b >= 250) return true;
                    }
                }

                if (normalizedColor.startsWith('#')) {
                    const hex = normalizedColor.replace('#', '');
                    if (hex.length === 3) {
                        const expanded = hex.split('').map(c => c + c).join('');
                        if (expanded === 'ffffff' || parseInt(expanded, 16) >= 0xFEFEFE) return true;
                    } else if (hex.length === 6) {
                        const r = parseInt(hex.substring(0, 2), 16);
                        const g = parseInt(hex.substring(2, 4), 16);
                        const b = parseInt(hex.substring(4, 6), 16);
                        if (r >= 250 && g >= 250 && b >= 250) return true;
                        const diff = (255 - r) + (255 - g) + (255 - b);
                        if (diff < 15) return true;
                    }
                }
                return false;
            };

            allPaths.forEach((path) => {
                const originalFill = path.getAttribute('fill') || '#ffffff';

                if (isWhiteColor(originalFill)) return;

                const strokePath = path.cloneNode(true);
                strokePath.setAttribute('class', 'logo-stroke');
                strokePath.setAttribute('fill', 'none');

                let strokeColor = '#00d4ff';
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

                const fillPath = path.cloneNode(true);
                fillPath.setAttribute('class', 'logo-fill');
                if (originalFill && originalFill !== 'none' && !isWhiteColor(originalFill)) {
                    fillPath.setAttribute('fill', originalFill);
                } else {
                    fillPath.setAttribute('fill', 'transparent');
                }
                fillPath.style.opacity = '0';
                fillGroup.appendChild(fillPath);

                const shimmerPath = path.cloneNode(true);
                shimmerPath.setAttribute('class', 'logo-shimmer');
                shimmerPath.setAttribute('fill', 'none');
                shimmerPath.setAttribute('stroke', '#ffffff');
                shimmerPath.setAttribute('stroke-width', '4');
                shimmerPath.setAttribute('stroke-linecap', 'round');
                shimmerPath.setAttribute('stroke-linejoin', 'round');
                shimmerGroup.appendChild(shimmerPath);
            });

            newSvg.appendChild(strokeGroup);
            newSvg.appendChild(shimmerGroup);
            newSvg.appendChild(fillGroup);

            this.container.innerHTML = '';
            this.container.appendChild(newSvg);

            console.log(`✅ SVG cargado: ${allPaths.length} paths procesados`);

            setTimeout(() => {
                this.initializeStrokes();
            }, 100);

        } catch (error) {
            console.error('Error al cargar el SVG:', error);
            this.container.innerHTML = `
                <div style="color: white; text-align: center; padding: 20px;">
                    <h3>⚠️ Error de CORS</h3>
                    <p>No se puede cargar el SVG desde archivo local.</p>
                </div>
            `;
        }
    }
}
