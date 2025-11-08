// Editor de Imágenes con Canvas API
class ImageEditor {
    constructor() {
        this.canvas = document.getElementById('imageCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.currentImage = null;
        this.imageData = null;
    }
    
    // Cargar imagen en el canvas
    async loadImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    this.currentImage = img;
                    this.canvas.width = img.width;
                    this.canvas.height = img.height;
                    this.ctx.drawImage(img, 0, 0);
                    this.imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
                    resolve(img);
                };
                img.onerror = reject;
                img.src = e.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }
    
    // Aplicar filtros
    applyFilter(filterType) {
        if (!this.imageData) return;
        
        const data = this.imageData.data;
        
        switch(filterType) {
            case 'grayscale':
                for (let i = 0; i < data.length; i += 4) {
                    const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
                    data[i] = data[i + 1] = data[i + 2] = gray;
                }
                break;
            case 'sepia':
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    data[i] = Math.min(255, (r * 0.393) + (g * 0.769) + (b * 0.189));
                    data[i + 1] = Math.min(255, (r * 0.349) + (g * 0.686) + (b * 0.168));
                    data[i + 2] = Math.min(255, (r * 0.272) + (g * 0.534) + (b * 0.131));
                }
                break;
            case 'invert':
                for (let i = 0; i < data.length; i += 4) {
                    data[i] = 255 - data[i];
                    data[i + 1] = 255 - data[i + 1];
                    data[i + 2] = 255 - data[i + 2];
                }
                break;
            case 'brightness':
                const brightness = 1.2;
                for (let i = 0; i < data.length; i += 4) {
                    data[i] = Math.min(255, data[i] * brightness);
                    data[i + 1] = Math.min(255, data[i + 1] * brightness);
                    data[i + 2] = Math.min(255, data[i + 2] * brightness);
                }
                break;
            case 'contrast':
                const contrast = 1.5;
                const factor = (259 * (contrast * 255 + 255)) / (255 * (259 - contrast * 255));
                for (let i = 0; i < data.length; i += 4) {
                    data[i] = Math.min(255, Math.max(0, factor * (data[i] - 128) + 128));
                    data[i + 1] = Math.min(255, Math.max(0, factor * (data[i + 1] - 128) + 128));
                    data[i + 2] = Math.min(255, Math.max(0, factor * (data[i + 2] - 128) + 128));
                }
                break;
        }
        
        this.ctx.putImageData(this.imageData, 0, 0);
    }
    
    // Ajustar brillo
    adjustBrightness(value) {
        if (!this.imageData) return;
        const data = this.imageData.data;
        const factor = value;
        
        for (let i = 0; i < data.length; i += 4) {
            data[i] = Math.min(255, Math.max(0, data[i] * factor));
            data[i + 1] = Math.min(255, Math.max(0, data[i + 1] * factor));
            data[i + 2] = Math.min(255, Math.max(0, data[i + 2] * factor));
        }
        
        this.ctx.putImageData(this.imageData, 0, 0);
    }
    
    // Ajustar contraste
    adjustContrast(value) {
        if (!this.imageData) return;
        const data = this.imageData.data;
        const factor = (259 * (value * 255 + 255)) / (255 * (259 - value * 255));
        
        for (let i = 0; i < data.length; i += 4) {
            data[i] = Math.min(255, Math.max(0, factor * (data[i] - 128) + 128));
            data[i + 1] = Math.min(255, Math.max(0, factor * (data[i + 1] - 128) + 128));
            data[i + 2] = Math.min(255, Math.max(0, factor * (data[i + 2] - 128) + 128));
        }
        
        this.ctx.putImageData(this.imageData, 0, 0);
    }
    
    // Redimensionar imagen
    resize(width, height) {
        if (!this.currentImage) return;
        
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx.drawImage(this.currentImage, 0, 0, width, height);
        this.imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    }
    
    // Obtener imagen como data URL
    getImageDataURL(format = 'image/png', quality = 1.0) {
        return this.canvas.toDataURL(format, quality);
    }
    
    // Obtener imagen como blob
    async getImageBlob(format = 'image/png', quality = 1.0) {
        return new Promise((resolve) => {
            this.canvas.toBlob((blob) => {
                resolve(blob);
            }, format, quality);
        });
    }
    
    // Convertir a SVG (básico)
    async convertToSVG() {
        if (!this.currentImage) return null;
        
        // Usar el vectorizador existente
        const dataURL = this.getImageDataURL();
        return dataURL;
    }
}

// Instancia global del editor
const imageEditor = new ImageEditor();

