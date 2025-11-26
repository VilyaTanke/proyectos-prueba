// Controlador Principal de la Aplicación
// Conecta todos los módulos y maneja la interacción del usuario

document.addEventListener('DOMContentLoaded', () => {
    // Inicializar controladores
    initImageLoader();
    initExportManager();
    initProjectManager();
    initPropertyControls();
    initTextLogoGenerator();
    initCharacterRecognizer();
});

// Inicializar cargador de imágenes
function initImageLoader() {
    const loadImageBtn = document.getElementById('loadImageBtn');
    const imageLoadModal = document.getElementById('imageLoadModal');
    const closeImageModal = document.getElementById('closeImageModal');
    const imageFileInput = document.getElementById('imageFileInput');
    const uploadArea = document.getElementById('uploadArea');
    const imagePreview = document.getElementById('imagePreview');
    const previewImage = document.getElementById('previewImage');
    const confirmImageBtn = document.getElementById('confirmImageBtn');
    const cancelImageBtn = document.getElementById('cancelImageBtn');
    
    let selectedFile = null;
    
    // Abrir modal
    loadImageBtn?.addEventListener('click', () => {
        imageLoadModal.style.display = 'flex';
    });
    
    // Cerrar modal
    closeImageModal?.addEventListener('click', () => {
        imageLoadModal.style.display = 'none';
        resetImageModal();
    });
    
    // Click en área de carga
    uploadArea?.addEventListener('click', () => {
        imageFileInput?.click();
    });
    
    // Drag and drop
    uploadArea?.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    
    uploadArea?.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });
    
    uploadArea?.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleImageFile(file);
        }
    });
    
    // Selección de archivo
    imageFileInput?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleImageFile(file);
        }
    });
    
    // Manejar archivo de imagen
    function handleImageFile(file) {
        selectedFile = file;
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImage.src = e.target.result;
            uploadArea.style.display = 'none';
            imagePreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
    
    // Confirmar imagen
    confirmImageBtn?.addEventListener('click', async () => {
        if (selectedFile) {
            try {
                // Si es SVG, cargarlo directamente
                if (selectedFile.type === 'image/svg+xml' || selectedFile.name.endsWith('.svg')) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const svgContainer = document.getElementById('svgContainer');
                        if (svgContainer) {
                            svgContainer.innerHTML = e.target.result;
                            // Recargar el logo
                            if (typeof loadSVGLogo === 'function') {
                                loadSVGLogo();
                            }
                        }
                    };
                    reader.readAsText(selectedFile);
                } else {
                    // Para otras imágenes, usar el editor
                    await imageEditor.loadImage(selectedFile);
                    // Vectorizar si es necesario
                    if (typeof vectorizeLogoAdvanced === 'function') {
                        const dataURL = imageEditor.getImageDataURL();
                        await vectorizeLogoAdvanced(dataURL);
                    }
                }
                
                imageLoadModal.style.display = 'none';
                resetImageModal();
            } catch (error) {
                console.error('Error cargando imagen:', error);
                alert('Error al cargar la imagen. Por favor, intenta de nuevo.');
            }
        }
    });
    
    // Cancelar
    cancelImageBtn?.addEventListener('click', () => {
        resetImageModal();
        uploadArea.style.display = 'block';
        imagePreview.style.display = 'none';
    });
    
    // Resetear modal
    function resetImageModal() {
        selectedFile = null;
        imageFileInput.value = '';
        uploadArea.style.display = 'block';
        imagePreview.style.display = 'none';
    }
}

// Inicializar gestor de exportación
function initExportManager() {
    const exportVideoBtn = document.getElementById('exportVideoBtn');
    const exportGifBtn = document.getElementById('exportGifBtn');
    const exportModal = document.getElementById('exportModal');
    const closeExportModal = document.getElementById('closeExportModal');
    const startExportBtn = document.getElementById('startExportBtn');
    
    // Abrir modal de exportación
    exportVideoBtn?.addEventListener('click', () => {
        exportModal.style.display = 'flex';
        document.querySelector('input[name="exportType"][value="video"]').checked = true;
    });
    
    exportGifBtn?.addEventListener('click', () => {
        exportModal.style.display = 'flex';
        document.querySelector('input[name="exportType"][value="gif"]').checked = true;
    });
    
    // Cerrar modal
    closeExportModal?.addEventListener('click', () => {
        exportModal.style.display = 'none';
    });
    
    // Iniciar exportación
    startExportBtn?.addEventListener('click', async () => {
        const exportType = document.querySelector('input[name="exportType"]:checked')?.value;
        const quality = document.getElementById('qualitySelect')?.value || 'medium';
        const fps = parseInt(document.getElementById('fpsSelect')?.value || '30');
        const logoContainer = document.getElementById('logoContainer');
        
        if (!logoContainer) {
            alert('No hay logo para exportar');
            return;
        }
        
        // Obtener duración de la animación actual
        const duration = parseFloat(document.getElementById('durationSlider')?.value || 2) * 1000;
        
        try {
            switch(exportType) {
                case 'video':
                    await exportManager.exportToVideo(logoContainer, duration, fps);
                    break;
                case 'gif':
                    await exportManager.exportToGIF(logoContainer, duration, fps);
                    break;
                case 'png':
                    await exportManager.exportToPNGSequence(logoContainer, duration, fps);
                    break;
            }
            
            exportModal.style.display = 'none';
        } catch (error) {
            console.error('Error exportando:', error);
            alert('Error al exportar. Por favor, intenta de nuevo.');
        }
    });
}

// Inicializar gestor de proyectos
function initProjectManager() {
    const saveProjectBtn = document.getElementById('saveProjectBtn');
    const loadProjectBtn = document.getElementById('loadProjectBtn');
    const projectFileInput = document.createElement('input');
    projectFileInput.type = 'file';
    projectFileInput.accept = '.json';
    projectFileInput.style.display = 'none';
    document.body.appendChild(projectFileInput);
    
    // Guardar proyecto
    saveProjectBtn?.addEventListener('click', () => {
        const projectName = prompt('Nombre del proyecto:', `Proyecto_${new Date().toISOString().split('T')[0]}`);
        if (projectName) {
            const projectData = projectManager.getCurrentProjectData();
            projectManager.saveProject(projectName, projectData);
            alert('Proyecto guardado exitosamente');
        }
    });
    
    // Cargar proyecto
    loadProjectBtn?.addEventListener('click', () => {
        projectFileInput.click();
    });
    
    projectFileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
            try {
                const project = await projectManager.loadProjectFromFile(file);
                projectManager.applyProjectData(project);
                alert('Proyecto cargado exitosamente');
            } catch (error) {
                console.error('Error cargando proyecto:', error);
                alert('Error al cargar el proyecto. Por favor, verifica que el archivo sea válido.');
            }
        }
    });
}

// Inicializar controles de propiedades
function initPropertyControls() {
    const durationSlider = document.getElementById('durationSlider');
    const delaySlider = document.getElementById('delaySlider');
    const scaleSlider = document.getElementById('scaleSlider');
    const rotationSlider = document.getElementById('rotationSlider');
    const opacitySlider = document.getElementById('opacitySlider');
    const bgColorPicker = document.getElementById('bgColorPicker');
    const applyPropertiesBtn = document.getElementById('applyPropertiesBtn');
    const resetPropertiesBtn = document.getElementById('resetPropertiesBtn');
    
    // Actualizar valores mostrados
    durationSlider?.addEventListener('input', (e) => {
        const value = document.getElementById('durationValue');
        if (value) value.textContent = `${e.target.value}s`;
    });
    
    delaySlider?.addEventListener('input', (e) => {
        const value = document.getElementById('delayValue');
        if (value) value.textContent = `${e.target.value}s`;
    });
    
    scaleSlider?.addEventListener('input', (e) => {
        const value = document.getElementById('scaleValue');
        if (value) value.textContent = `${e.target.value}x`;
    });
    
    rotationSlider?.addEventListener('input', (e) => {
        const value = document.getElementById('rotationValue');
        if (value) value.textContent = `${e.target.value}°`;
    });
    
    opacitySlider?.addEventListener('input', (e) => {
        const value = document.getElementById('opacityValue');
        if (value) value.textContent = `${Math.round(e.target.value * 100)}%`;
    });
    
    // Aplicar color de fondo
    bgColorPicker?.addEventListener('change', (e) => {
        document.body.style.background = `linear-gradient(135deg, ${e.target.value} 0%, ${adjustColorBrightness(e.target.value, -20)} 100%)`;
    });
    
    // Aplicar propiedades
    applyPropertiesBtn?.addEventListener('click', () => {
        const logoContainer = document.getElementById('logoContainer');
        if (!logoContainer) return;
        
        const duration = parseFloat(durationSlider?.value || 2);
        const delay = parseFloat(delaySlider?.value || 0);
        const scale = parseFloat(scaleSlider?.value || 1);
        const rotation = parseFloat(rotationSlider?.value || 0);
        const opacity = parseFloat(opacitySlider?.value || 1);
        const easing = document.getElementById('easingSelect')?.value || 'ease';
        const iterations = document.getElementById('iterationSelect')?.value || '1';
        
        // Guardar propiedades aplicadas para mantenerlas entre animaciones
        if (typeof saveAppliedProperties === 'function') {
            saveAppliedProperties(
                scale,
                rotation,
                opacity,
                `scale(${scale}) rotate(${rotation}deg)`,
                `${duration}s`,
                `${delay}s`,
                iterations,
                easing
            );
        }
        
        // Aplicar propiedades al logo
        logoContainer.style.transform = `scale(${scale}) rotate(${rotation}deg)`;
        logoContainer.style.opacity = opacity;
        logoContainer.style.animationDuration = `${duration}s`;
        logoContainer.style.animationDelay = `${delay}s`;
        logoContainer.style.animationIterationCount = iterations;
        logoContainer.style.animationTimingFunction = easing;
        
        alert('Propiedades aplicadas exitosamente');
    });
    
    // Resetear propiedades
    resetPropertiesBtn?.addEventListener('click', () => {
        if (durationSlider) durationSlider.value = 2;
        if (delaySlider) delaySlider.value = 0;
        if (scaleSlider) scaleSlider.value = 1;
        if (rotationSlider) rotationSlider.value = 0;
        if (opacitySlider) opacitySlider.value = 1;
        if (bgColorPicker) bgColorPicker.value = '#1a1a2e';
        if (document.getElementById('iterationSelect')) document.getElementById('iterationSelect').value = '1';
        if (document.getElementById('easingSelect')) document.getElementById('easingSelect').value = 'ease';
        
        // Resetear propiedades guardadas
        if (typeof saveAppliedProperties === 'function') {
            saveAppliedProperties(1, 0, 1, '', '', '', '', '');
        }
        
        // Actualizar valores mostrados
        if (typeof projectManager !== 'undefined' && projectManager.updatePropertyValues) {
            projectManager.updatePropertyValues();
        }
        
        // Resetear logo
        const logoContainer = document.getElementById('logoContainer');
        if (logoContainer) {
            logoContainer.style.transform = '';
            logoContainer.style.opacity = '';
            logoContainer.style.animationDuration = '';
            logoContainer.style.animationDelay = '';
            logoContainer.style.animationIterationCount = '';
            logoContainer.style.animationTimingFunction = '';
        }
        
        // Resetear fondo
        document.body.style.background = '';
    });
}

// Inicializar generador de logo desde texto
function initTextLogoGenerator() {
    const createTextLogoBtn = document.getElementById('createTextLogoBtn');
    const textLogoModal = document.getElementById('textLogoModal');
    const closeTextLogoModal = document.getElementById('closeTextLogoModal');
    const logoTextInput = document.getElementById('logoTextInput');
    const fontFamilySelect = document.getElementById('fontFamilySelect');
    const fontSizeSlider = document.getElementById('fontSizeSlider');
    const fontSizeValue = document.getElementById('fontSizeValue');
    const fontWeightSelect = document.getElementById('fontWeightSelect');
    const textColorPicker = document.getElementById('textColorPicker');
    const strokeColorPicker = document.getElementById('strokeColorPicker');
    const strokeWidthSlider = document.getElementById('strokeWidthSlider');
    const strokeWidthValue = document.getElementById('strokeWidthValue');
    const letterSpacingSlider = document.getElementById('letterSpacingSlider');
    const letterSpacingValue = document.getElementById('letterSpacingValue');
    const generateTextLogoBtn = document.getElementById('generateTextLogoBtn');
    const cancelTextLogoBtn = document.getElementById('cancelTextLogoBtn');
    
    // Abrir modal
    createTextLogoBtn?.addEventListener('click', () => {
        textLogoModal.style.display = 'flex';
        // Actualizar preview inicial
        updateTextLogoPreview();
    });
    
    // Cerrar modal
    closeTextLogoModal?.addEventListener('click', () => {
        textLogoModal.style.display = 'none';
    });
    
    cancelTextLogoBtn?.addEventListener('click', () => {
        textLogoModal.style.display = 'none';
    });
    
    // Actualizar preview en tiempo real
    logoTextInput?.addEventListener('input', updateTextLogoPreview);
    fontFamilySelect?.addEventListener('change', updateTextLogoPreview);
    fontSizeSlider?.addEventListener('input', (e) => {
        if (fontSizeValue) fontSizeValue.textContent = `${e.target.value}px`;
        updateTextLogoPreview();
    });
    fontWeightSelect?.addEventListener('change', updateTextLogoPreview);
    textColorPicker?.addEventListener('change', updateTextLogoPreview);
    strokeColorPicker?.addEventListener('change', updateTextLogoPreview);
    strokeWidthSlider?.addEventListener('input', (e) => {
        if (strokeWidthValue) strokeWidthValue.textContent = `${e.target.value}px`;
        updateTextLogoPreview();
    });
    letterSpacingSlider?.addEventListener('input', (e) => {
        if (letterSpacingValue) letterSpacingValue.textContent = `${e.target.value}px`;
        updateTextLogoPreview();
    });
    
    // Función para actualizar preview
    function updateTextLogoPreview() {
        const text = logoTextInput?.value || 'Tu Texto';
        const settings = {
            fontFamily: fontFamilySelect?.value || 'Arial, sans-serif',
            fontSize: parseInt(fontSizeSlider?.value || 80),
            fontWeight: parseInt(fontWeightSelect?.value || 400),
            textColor: textColorPicker?.value || '#ffffff',
            strokeColor: strokeColorPicker?.value || '#00d4ff',
            strokeWidth: parseFloat(strokeWidthSlider?.value || 2),
            letterSpacing: parseInt(letterSpacingSlider?.value || 0)
        };
        
        textLogoGenerator.currentSettings = settings;
        textLogoGenerator.updatePreview(text, settings);
    }
    
    // Generar logo
    generateTextLogoBtn?.addEventListener('click', () => {
        const text = logoTextInput?.value || 'Tu Texto';
        const settings = {
            fontFamily: fontFamilySelect?.value || 'Arial, sans-serif',
            fontSize: parseInt(fontSizeSlider?.value || 80),
            fontWeight: parseInt(fontWeightSelect?.value || 400),
            textColor: textColorPicker?.value || '#ffffff',
            strokeColor: strokeColorPicker?.value || '#00d4ff',
            strokeWidth: parseFloat(strokeWidthSlider?.value || 2),
            letterSpacing: parseInt(letterSpacingSlider?.value || 0)
        };
        
        // Generar SVG (ahora es asíncrono)
        (async () => {
            try {
                const svg = await textLogoGenerator.generateSVGFromText(text, settings);
                
                // Aplicar al contenedor (esto ya inicializa los strokes)
                textLogoGenerator.applyLogoToContainer(svg);
                
                // Aplicar automáticamente la animación VideoBolt Flip
                setTimeout(() => {
                    if (typeof playVideoBoltAnimation === 'function') {
                        // Seleccionar la animación VideoBolt Flip en la galería
                        const flipCard = document.querySelector('[data-animation="flip"]');
                        if (flipCard) {
                            document.querySelectorAll('.anim-card').forEach(c => c.classList.remove('active'));
                            flipCard.classList.add('active');
                            if (typeof currentAnimation !== 'undefined') {
                                currentAnimation = 'flip';
                            }
                        }
                        
                        // Reproducir la animación
                        playVideoBoltAnimation();
                    }
                }, 200);
                
                // Cerrar modal
                textLogoModal.style.display = 'none';
                
                // Mostrar mensaje de éxito
                alert('Logo generado exitosamente! La animación VideoBolt Flip se aplicará automáticamente.');
            } catch (error) {
                console.error('Error generando logo:', error);
                alert('Error al generar el logo. Por favor, intenta de nuevo.');
            }
        })();
    });
}

// Inicializar reconocedor de caracteres
function initCharacterRecognizer() {
    const recognizeCharactersBtn = document.getElementById('recognizeCharactersBtn');
    
    // Event listener para el botón
    recognizeCharactersBtn?.addEventListener('click', () => {
        if (typeof recognizeLogoCharacters === 'function') {
            recognizeLogoCharacters();
        } else {
            console.error('La función recognizeLogoCharacters no está disponible');
            alert('La función de reconocimiento de caracteres no está disponible. Asegúrate de que el logo esté cargado.');
        }
    });
}

// Función auxiliar para ajustar brillo de color
function adjustColorBrightness(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + percent));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + percent));
    const b = Math.min(255, Math.max(0, (num & 0x0000FF) + percent));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

