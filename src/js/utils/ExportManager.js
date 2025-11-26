export class ExportManager {
    constructor() {
        this.isExporting = false;
        this.frames = [];
        this.currentFrame = 0;
    }

    async exportToVideo(logoContainer, duration = 2000, fps = 30) {
        if (this.isExporting) return;

        this.isExporting = true;
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const container = logoContainer;
        const rect = container.getBoundingClientRect();

        canvas.width = rect.width;
        canvas.height = rect.height;

        try {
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

                const startTime = Date.now();
                const frameDuration = 1000 / fps;
                let lastFrameTime = 0;

                const captureFrame = () => {
                    const now = Date.now();
                    if (now - lastFrameTime >= frameDuration) {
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
            alert('Exportación de video requiere html2canvas. Exportando como secuencia PNG...');
            await this.exportToPNGSequence(logoContainer, duration, fps);
            this.isExporting = false;
        }
    }

    async exportToGIF(logoContainer, duration = 2000, fps = 30) {
        if (this.isExporting) return;

        this.isExporting = true;
        this.frames = [];
        this.currentFrame = 0;

        alert('Exportación de GIF requiere html2canvas. Por favor, instala html2canvas para esta funcionalidad.');

        await this.exportToPNGSequence(logoContainer, duration, fps);
        this.isExporting = false;
    }

    async exportToPNGSequence(logoContainer, duration = 2000, fps = 30) {
        if (this.isExporting) return;

        this.isExporting = true;
        const totalFrames = Math.floor((duration / 1000) * fps);
        const frameInterval = duration / totalFrames;

        for (let i = 0; i < totalFrames; i++) {
            await new Promise(resolve => setTimeout(resolve, frameInterval));

            try {
                const svgContainer = document.getElementById('svgContainer');
                if (svgContainer) {
                    const svgElement = svgContainer.querySelector('svg');
                    if (svgElement) {
                        const svgData = new XMLSerializer().serializeToString(svgElement);
                        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
                        const url = URL.createObjectURL(svgBlob);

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

    downloadFile(url, filename) {
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
}
