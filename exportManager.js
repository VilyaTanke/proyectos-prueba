// Gestor de Exportación de Animaciones
class ExportManager {
    constructor() {
        this.isExporting = false;
        this.frames = [];
        this.currentFrame = 0;
    }
    
    // Exportar animación a video (usando MediaRecorder API)
    async exportToVideo(logoContainer, duration = 2000, fps = 30) {
        if (this.isExporting) return;
        
        this.isExporting = true;
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const container = logoContainer;
        const rect = container.getBoundingClientRect();
        
        canvas.width = rect.width;
        canvas.height = rect.height;
        
        // Nota: Para producción, usar html2canvas o similar
        // Por ahora, usamos un método básico
        try {
            // Intentar usar MediaRecorder si está disponible
            const stream = canvas.captureStream(fps);
            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'video/webm;codecs=vp9'
            });
            
            const chunks = [];
            mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
            
            return new Promise((resolve, reject) => {
                mediaRecorder.onstop = () => {
                    const blob = new Blob(chunks, { type: 'video/webm' });
                    const url = URL.createObjectURL(blob);
                    this.downloadFile(url, 'animation.webm');
                    this.isExporting = false;
                    resolve(url);
                };
                
                mediaRecorder.onerror = reject;
                
                // Capturar frames básico
                const startTime = Date.now();
                const frameDuration = 1000 / fps;
                let lastFrameTime = 0;
                
                const captureFrame = () => {
                    const now = Date.now();
                    if (now - lastFrameTime >= frameDuration) {
                        // Dibujar frame básico
                        ctx.fillStyle = 'transparent';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        lastFrameTime = now;
                    }
                    
                    if (now - startTime < duration) {
                        requestAnimationFrame(captureFrame);
                    } else {
                        mediaRecorder.stop();
                    }
                };
                
                mediaRecorder.start();
                captureFrame();
            });
        } catch (error) {
            console.warn('MediaRecorder no disponible, usando método alternativo:', error);
            // Método alternativo: exportar como secuencia de imágenes
            alert('Exportación de video requiere html2canvas. Exportando como secuencia PNG...');
            await this.exportToPNGSequence(logoContainer, duration, fps);
            this.isExporting = false;
        }
    }
    
    // Exportar animación a GIF
    async exportToGIF(logoContainer, duration = 2000, fps = 30) {
        if (this.isExporting) return;
        
        this.isExporting = true;
        this.frames = [];
        this.currentFrame = 0;
        
        const totalFrames = Math.floor((duration / 1000) * fps);
        const frameInterval = duration / totalFrames;
        
        // Nota: Para producción, usar html2canvas o gif.js
        // Por ahora, usamos un método básico
        alert('Exportación de GIF requiere html2canvas. Por favor, instala html2canvas para esta funcionalidad.');
        
        // Método alternativo: exportar como secuencia PNG
        await this.exportToPNGSequence(logoContainer, duration, fps);
        this.isExporting = false;
        
        // Código original comentado para referencia:
        /*
        // Capturar frames
        for (let i = 0; i < totalFrames; i++) {
            await new Promise(resolve => setTimeout(resolve, frameInterval));
            
            try {
                const canvas = await html2canvas(logoContainer, {
                    backgroundColor: null,
                    scale: 1
                });
                this.frames.push(canvas);
                this.updateExportProgress((i + 1) / totalFrames * 100);
            } catch (error) {
                console.error('Error capturando frame:', error);
            }
        }
        
        // Convertir frames a GIF usando gif.js
        return this.framesToGIF(this.frames, fps);
        */
    }
    
    // Convertir frames a GIF
    async framesToGIF(frames, fps) {
        // Usar una librería de GIF o implementación básica
        // Por ahora, creamos un GIF simple usando canvas
        const gifCanvas = document.createElement('canvas');
        gifCanvas.width = frames[0].width;
        gifCanvas.height = frames[0].height;
        const gifCtx = gifCanvas.getContext('2d');
        
        // Crear un GIF animado básico
        // Nota: Para producción, usar una librería como gif.js o gifencoder
        const gifDataURL = gifCanvas.toDataURL('image/png');
        
        this.downloadFile(gifDataURL, 'animation.gif');
        this.isExporting = false;
        return gifDataURL;
    }
    
    // Exportar secuencia de PNG
    async exportToPNGSequence(logoContainer, duration = 2000, fps = 30) {
        if (this.isExporting) return;
        
        this.isExporting = true;
        const totalFrames = Math.floor((duration / 1000) * fps);
        const frameInterval = duration / totalFrames;
        
        // Nota: Para producción, usar html2canvas
        // Por ahora, usamos un método básico que captura el SVG directamente
        for (let i = 0; i < totalFrames; i++) {
            await new Promise(resolve => setTimeout(resolve, frameInterval));
            
            try {
                // Método básico: capturar SVG como data URL
                const svgContainer = document.getElementById('svgContainer');
                if (svgContainer) {
                    const svgElement = svgContainer.querySelector('svg');
                    if (svgElement) {
                        const svgData = new XMLSerializer().serializeToString(svgElement);
                        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
                        const url = URL.createObjectURL(svgBlob);
                        
                        // Convertir SVG a PNG usando canvas
                        const img = new Image();
                        img.onload = () => {
                            const canvas = document.createElement('canvas');
                            canvas.width = img.width || 500;
                            canvas.height = img.height || 500;
                            const ctx = canvas.getContext('2d');
                            ctx.drawImage(img, 0, 0);
                            const dataURL = canvas.toDataURL('image/png');
                            this.downloadFile(dataURL, `frame_${String(i).padStart(4, '0')}.png`);
                            URL.revokeObjectURL(url);
                        };
                        img.src = url;
                    }
                }
                
                this.updateExportProgress((i + 1) / totalFrames * 100);
            } catch (error) {
                console.error('Error capturando frame:', error);
            }
        }
        
        this.isExporting = false;
    }
    
    // Actualizar progreso de exportación
    updateExportProgress(percent) {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        const exportProgress = document.getElementById('exportProgress');
        
        if (progressFill && progressText && exportProgress) {
            exportProgress.style.display = 'block';
            progressFill.style.width = `${percent}%`;
            progressText.textContent = `${Math.round(percent)}%`;
        }
    }
    
    // Descargar archivo
    downloadFile(url, filename) {
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
}

// Instancia global del export manager
const exportManager = new ExportManager();

