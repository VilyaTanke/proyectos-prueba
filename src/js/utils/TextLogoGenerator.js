export class TextLogoGenerator {
    constructor() {
        this.currentText = '';
        this.currentSettings = {
            fontFamily: 'Arial, sans-serif',
            fontSize: 80,
            fontWeight: 400,
            textColor: '#ffffff',
            strokeColor: '#00d4ff',
            strokeWidth: 2,
            letterSpacing: 0
        };
    }

    async generateSVGFromText(text, settings = {}) {
        const config = { ...this.currentSettings, ...settings };

        if (!text || text.trim() === '') {
            text = 'Tu Texto';
        }

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svg.setAttribute('viewBox', '0 0 400 200');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        svg.setAttribute('class', 'logo');
        svg.setAttribute('id', 'logoSvg');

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
        svg.appendChild(defs);

        const strokeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        strokeGroup.setAttribute('class', 'logo-stroke-group');

        const fillGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        fillGroup.setAttribute('class', 'logo-fill-group');
        fillGroup.style.opacity = '0';

        const shimmerGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        shimmerGroup.setAttribute('class', 'logo-shimmer-group');

        const paths = await this.convertTextToPaths(text, config);

        paths.forEach((pathData) => {
            const strokePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            strokePath.setAttribute('d', pathData);
            strokePath.setAttribute('class', 'logo-stroke');
            strokePath.setAttribute('fill', 'none');
            strokePath.setAttribute('stroke', config.strokeColor);
            strokePath.setAttribute('stroke-width', config.strokeWidth);
            strokePath.setAttribute('stroke-linecap', 'round');
            strokePath.setAttribute('stroke-linejoin', 'round');
            strokeGroup.appendChild(strokePath);

            const fillPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            fillPath.setAttribute('d', pathData);
            fillPath.setAttribute('class', 'logo-fill');
            fillPath.setAttribute('fill', config.textColor);
            fillPath.setAttribute('stroke', 'none');
            fillGroup.appendChild(fillPath);

            const shimmerPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            shimmerPath.setAttribute('d', pathData);
            shimmerPath.setAttribute('class', 'logo-shimmer');
            shimmerPath.setAttribute('fill', 'none');
            shimmerPath.setAttribute('stroke', '#ffffff');
            shimmerPath.setAttribute('stroke-width', config.strokeWidth * 1.5);
            shimmerPath.setAttribute('stroke-linecap', 'round');
            shimmerPath.setAttribute('stroke-linejoin', 'round');
            shimmerPath.setAttribute('filter', 'url(#glow)');
            shimmerGroup.appendChild(shimmerPath);
        });

        svg.appendChild(strokeGroup);
        svg.appendChild(fillGroup);
        svg.appendChild(shimmerGroup);

        return svg;
    }

    createTextPath(text, x, y, config) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 400;
        canvas.height = 200;

        ctx.font = `${config.fontWeight} ${config.fontSize}px ${config.fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = config.fontSize;

        const padding = 10;
        const path = `M ${x - textWidth / 2 - padding} ${y - textHeight / 2 - padding} 
                     L ${x + textWidth / 2 + padding} ${y - textHeight / 2 - padding}
                     L ${x + textWidth / 2 + padding} ${y + textHeight / 2 + padding}
                     L ${x - textWidth / 2 - padding} ${y + textHeight / 2 + padding} Z`;

        return path;
    }

    async convertTextToPaths(text, config) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 800;
        canvas.height = 400;

        ctx.font = `${config.fontWeight} ${config.fontSize}px ${config.fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = config.fontSize;

        ctx.fillStyle = '#000000';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        const paths = [];
        const visited = new Set();

        const startX = Math.max(0, (canvas.width / 2) - (textWidth / 2) - 20);
        const endX = Math.min(canvas.width, (canvas.width / 2) + (textWidth / 2) + 20);
        const startY = Math.max(0, (canvas.height / 2) - (textHeight / 2) - 20);
        const endY = Math.min(canvas.height, (canvas.height / 2) + (textHeight / 2) + 20);

        for (let y = startY; y < endY; y++) {
            for (let x = startX; x < endX; x++) {
                const idx = (y * canvas.width + x) * 4;
                if (data[idx] < 128 && !visited.has(`${x},${y}`)) {
                    const path = this.traceContour(x, y, data, canvas.width, canvas.height, visited);
                    if (path && path.length > 10) {
                        const svgPath = this.contourToPath(path, canvas.width, canvas.height);
                        if (svgPath) {
                            paths.push(svgPath);
                        }
                    }
                }
            }
        }

        if (paths.length === 0) {
            return [this.createTextPath(text, 200, 100, config)];
        }

        return paths;
    }

    traceContour(startX, startY, data, width, height, visited) {
        const path = [];
        const directions = [[0, -1], [1, 0], [0, 1], [-1, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]];
        let x = startX;
        let y = startY;
        let dir = 0;

        do {
            if (x < 0 || x >= width || y < 0 || y >= height) break;

            const key = `${x},${y}`;
            if (visited.has(key)) break;
            visited.add(key);
            path.push([x, y]);

            let found = false;
            for (let i = 0; i < 8; i++) {
                const checkDir = (dir + i) % 8;
                const [dx, dy] = directions[checkDir];
                const nx = x + dx;
                const ny = y + dy;

                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                    const idx = (ny * width + nx) * 4;
                    if (data[idx] < 128) {
                        x = nx;
                        y = ny;
                        dir = checkDir;
                        found = true;
                        break;
                    }
                }
            }

            if (!found) break;
        } while (path.length < 10000 && (x !== startX || y !== startY || path.length < 10));

        return path;
    }

    contourToPath(contour, width, height) {
        if (contour.length === 0) return '';

        const scaleX = 400 / width;
        const scaleY = 200 / height;

        const minX = Math.min(...contour.map(p => p[0]));
        const maxX = Math.max(...contour.map(p => p[0]));
        const minY = Math.min(...contour.map(p => p[1]));
        const maxY = Math.max(...contour.map(p => p[1]));

        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;

        const offsetX = 200 - (centerX * scaleX);
        const offsetY = 100 - (centerY * scaleY);

        let path = `M ${(contour[0][0] * scaleX + offsetX).toFixed(2)} ${(contour[0][1] * scaleY + offsetY).toFixed(2)}`;

        let lastX = contour[0][0] * scaleX + offsetX;
        let lastY = contour[0][1] * scaleY + offsetY;

        for (let i = 1; i < contour.length; i++) {
            const x = contour[i][0] * scaleX + offsetX;
            const y = contour[i][1] * scaleY + offsetY;

            const dx = Math.abs(x - lastX);
            const dy = Math.abs(y - lastY);
            if (dx > 0.5 || dy > 0.5 || i % 5 === 0) {
                path += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
                lastX = x;
                lastY = y;
            }
        }

        path += ' Z';
        return path;
    }

    updatePreview(text, settings = {}) {
        const config = { ...this.currentSettings, ...settings };
        const previewSVG = document.getElementById('previewSVG');
        const previewText = document.getElementById('previewText');

        if (!previewSVG || !previewText) return;

        if (!text || text.trim() === '') {
            text = 'Tu Texto';
        }

        previewText.textContent = text;
        previewText.setAttribute('font-family', config.fontFamily);
        previewText.setAttribute('font-size', config.fontSize);
        previewText.setAttribute('font-weight', config.fontWeight);
        previewText.setAttribute('fill', config.textColor);
        previewText.setAttribute('stroke', config.strokeColor);
        previewText.setAttribute('stroke-width', config.strokeWidth);
        previewText.setAttribute('letter-spacing', `${config.letterSpacing}px`);
    }
}
