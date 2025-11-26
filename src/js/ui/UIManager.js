import { TextLogoGenerator } from '../utils/TextLogoGenerator.js';
import { vectorizeLogoAdvanced } from '../utils/Vectorizer.js';
import { ExportManager } from '../utils/ExportManager.js';

export class UIManager {
    constructor(animationEngine) {
        this.animationEngine = animationEngine;
        this.textLogoGenerator = new TextLogoGenerator();
        this.exportManager = new ExportManager();
        this.currentAnimation = 'flip';
        this.selectedAnimations = new Set(['flip']);
        this.isMixMode = false;

        this.initElements();
        this.initEventListeners();
        this.initImageLoader();
        this.initTextLogoGenerator();
        this.initExportManager();
    }

    initElements() {
        this.playBtn = document.getElementById('playBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.mixPlayBtn = document.getElementById('mixPlayBtn');
        this.simpleModeBtn = document.getElementById('simpleModeBtn');
        this.mixModeBtn = document.getElementById('mixModeBtn');
        this.mixControls = document.getElementById('mixControls');
        this.animCards = document.querySelectorAll('.anim-card');
        this.categoryBtns = document.querySelectorAll('.category-btn');
        this.searchInput = document.querySelector('.search-input');

        // Property inputs
        this.scaleInput = document.getElementById('scaleInput');
        this.scaleValue = document.getElementById('scaleValue');
        this.rotationInput = document.getElementById('rotationInput');
        this.rotationValue = document.getElementById('rotationValue');
        this.opacityInput = document.getElementById('opacityInput');
        this.opacityValue = document.getElementById('opacityValue');
        this.animDurationInput = document.getElementById('animDurationInput');
        this.animDelayInput = document.getElementById('animDelayInput');
        this.animIterationInput = document.getElementById('animIterationInput');
        this.animTimingInput = document.getElementById('animTimingInput');
        this.applyPropsBtn = document.getElementById('applyPropsBtn');
        this.resetPropsBtn = document.getElementById('resetPropsBtn');
    }

    initEventListeners() {
        // Play/Reset buttons
        if (this.playBtn) {
            this.playBtn.addEventListener('click', () => {
                if (this.isMixMode) {
                    this.playMixedAnimations();
                } else {
                    this.animationEngine.playAnimation(this.currentAnimation);
                }
            });
        }

        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => {
                this.animationEngine.resetAnimation();
            });
        }

        if (this.mixPlayBtn) {
            this.mixPlayBtn.addEventListener('click', () => {
                this.playMixedAnimations();
            });
        }

        // Mode switching
        if (this.simpleModeBtn) {
            this.simpleModeBtn.addEventListener('click', () => {
                this.switchMode('simple');
                this.simpleModeBtn.classList.add('active');
                this.mixModeBtn.classList.remove('active');
            });
        }

        if (this.mixModeBtn) {
            this.mixModeBtn.addEventListener('click', () => {
                this.switchMode('mix');
                this.mixModeBtn.classList.add('active');
                this.simpleModeBtn.classList.remove('active');
            });
        }

        // Animation selection
        this.animCards.forEach(card => {
            card.addEventListener('click', () => {
                const anim = card.getAttribute('data-animation');
                this.selectAnimation(anim, card);
            });
        });

        // Category filtering
        this.categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.categoryBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const category = btn.getAttribute('data-category');
                this.filterByCategory(category);
            });
        });

        // Search
        if (this.searchInput) {
            this.searchInput.addEventListener('input', (e) => {
                this.filterBySearch(e.target.value);
            });
        }

        // Properties
        this.initPropertyListeners();
    }

    initPropertyListeners() {
        const updateProperty = () => {
            const scale = this.scaleInput ? parseFloat(this.scaleInput.value) : 1;
            const rotation = this.rotationInput ? parseInt(this.rotationInput.value) : 0;
            const opacity = this.opacityInput ? parseFloat(this.opacityInput.value) : 1;

            if (this.scaleValue) this.scaleValue.textContent = scale;
            if (this.rotationValue) this.rotationValue.textContent = `${rotation}°`;
            if (this.opacityValue) this.opacityValue.textContent = opacity;

            this.animationEngine.setAppliedProperties({
                scale,
                rotation,
                opacity
            });
            this.animationEngine.applySavedProperties();
        };

        if (this.scaleInput) this.scaleInput.addEventListener('input', updateProperty);
        if (this.rotationInput) this.rotationInput.addEventListener('input', updateProperty);
        if (this.opacityInput) this.opacityInput.addEventListener('input', updateProperty);

        if (this.applyPropsBtn) {
            this.applyPropsBtn.addEventListener('click', () => {
                const duration = this.animDurationInput ? this.animDurationInput.value : '';
                const delay = this.animDelayInput ? this.animDelayInput.value : '';
                const iteration = this.animIterationInput ? this.animIterationInput.value : '';
                const timing = this.animTimingInput ? this.animTimingInput.value : '';

                this.animationEngine.setAppliedProperties({
                    animationDuration: duration,
                    animationDelay: delay,
                    animationIterationCount: iteration,
                    animationTimingFunction: timing
                });
                this.animationEngine.applyAnimationProperties();
            });
        }

        if (this.resetPropsBtn) {
            this.resetPropsBtn.addEventListener('click', () => {
                if (this.scaleInput) this.scaleInput.value = 1;
                if (this.rotationInput) this.rotationInput.value = 0;
                if (this.opacityInput) this.opacityInput.value = 1;
                if (this.animDurationInput) this.animDurationInput.value = '';
                if (this.animDelayInput) this.animDelayInput.value = '';
                if (this.animIterationInput) this.animIterationInput.value = '';
                if (this.animTimingInput) this.animTimingInput.value = 'ease';

                updateProperty();
                this.animationEngine.setAppliedProperties({
                    animationDuration: '',
                    animationDelay: '',
                    animationIterationCount: '',
                    animationTimingFunction: ''
                });
                this.animationEngine.applyAnimationProperties();
            });
        }
    }

    initImageLoader() {
        const uploadBtn = document.getElementById('uploadBtn');
        const imageLoaderModal = document.getElementById('imageLoaderModal');
        const fileInput = document.getElementById('fileInput');
        const uploadArea = document.getElementById('uploadArea');
        const imagePreview = document.getElementById('imagePreview');
        const previewImage = document.getElementById('previewImage');
        const processImageBtn = document.getElementById('processImageBtn');

        if (uploadBtn) {
            uploadBtn.addEventListener('click', () => {
                imageLoaderModal.style.display = 'flex';
            });
        }

        if (uploadArea) {
            uploadArea.addEventListener('click', () => {
                fileInput.click();
            });

            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('drag-over');
            });

            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('drag-over');
            });

            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('drag-over');
                const file = e.dataTransfer.files[0];
                if (file) this.handleImageFile(file, previewImage, uploadArea, imagePreview);
            });
        }

        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) this.handleImageFile(file, previewImage, uploadArea, imagePreview);
            });
        }

        if (processImageBtn) {
            processImageBtn.addEventListener('click', async () => {
                if (this.selectedFile) {
                    try {
                        if (this.selectedFile.type === 'image/svg+xml' || this.selectedFile.name.endsWith('.svg')) {
                            const reader = new FileReader();
                            reader.onload = (e) => {
                                const svgContainer = document.getElementById('svgContainer');
                                if (svgContainer) {
                                    svgContainer.innerHTML = e.target.result;
                                    this.animationEngine.svgManager.loadSVGLogo(URL.createObjectURL(this.selectedFile));
                                }
                            };
                            reader.readAsText(this.selectedFile);
                        } else {
                            // Raster image
                            const reader = new FileReader();
                            reader.onload = async (e) => {
                                const dataURL = e.target.result;
                                await vectorizeLogoAdvanced(dataURL);
                            };
                            reader.readAsDataURL(this.selectedFile);
                        }
                        imageLoaderModal.style.display = 'none';
                    } catch (error) {
                        console.error('Error processing image:', error);
                        alert('Error al procesar la imagen.');
                    }
                }
            });
        }
    }

    handleImageFile(file, previewImage, uploadArea, imagePreview) {
        this.selectedFile = file;
        const reader = new FileReader();
        reader.onload = (e) => {
            if (previewImage) previewImage.src = e.target.result;
            if (uploadArea) uploadArea.style.display = 'none';
            if (imagePreview) imagePreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }

    initTextLogoGenerator() {
        const textLogoBtn = document.getElementById('textLogoBtn');
        const textLogoModal = document.getElementById('textLogoModal');
        const generateTextLogoBtn = document.getElementById('generateTextLogoBtn');

        if (textLogoBtn) {
            textLogoBtn.addEventListener('click', () => {
                textLogoModal.style.display = 'flex';
                this.updateTextLogoPreview();
            });
        }

        const inputs = ['logoTextInput', 'fontFamilyInput', 'textColorInput'];
        inputs.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('input', () => this.updateTextLogoPreview());
            }
        });

        if (generateTextLogoBtn) {
            generateTextLogoBtn.addEventListener('click', async () => {
                const text = document.getElementById('logoTextInput')?.value || 'Tu Texto';
                const fontFamily = document.getElementById('fontFamilyInput')?.value || 'Arial';
                const color = document.getElementById('textColorInput')?.value || '#ffffff';

                const svg = await this.textLogoGenerator.generateSVGFromText(text, {
                    fontFamily,
                    textColor: color,
                    strokeColor: '#00d4ff',
                    strokeWidth: 2
                });

                const svgContainer = document.getElementById('svgContainer');
                if (svgContainer) {
                    svgContainer.innerHTML = '';
                    svgContainer.appendChild(svg);

                    setTimeout(() => {
                        this.animationEngine.svgManager.initializeStrokes();
                    }, 100);
                }

                textLogoModal.style.display = 'none';
            });
        }
    }

    updateTextLogoPreview() {
        // Simple preview update if needed
    }

    initExportManager() {
        const exportBtn = document.getElementById('exportBtn');
        const exportModal = document.getElementById('exportModal');
        const startExportBtn = document.getElementById('startExportBtn');

        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                exportModal.style.display = 'flex';
            });
        }

        if (startExportBtn) {
            startExportBtn.addEventListener('click', async () => {
                const exportFormat = document.querySelector('input[name="exportFormat"]:checked')?.value || 'webm';
                const logoContainer = document.getElementById('logoContainer');

                if (logoContainer) {
                    try {
                        if (exportFormat === 'webm') {
                            await this.exportManager.exportToVideo(logoContainer);
                        } else if (exportFormat === 'gif') {
                            await this.exportManager.exportToGIF(logoContainer);
                        } else if (exportFormat === 'png') {
                            await this.exportManager.exportToPNGSequence(logoContainer);
                        }
                        exportModal.style.display = 'none';
                    } catch (error) {
                        console.error('Error exporting:', error);
                        alert('Error al exportar.');
                    }
                }
            });
        }
    }

    switchMode(mode) {
        this.isMixMode = mode === 'mix';

        if (this.isMixMode) {
            if (this.mixControls) this.mixControls.style.display = 'block';
            this.animCards.forEach(card => {
                const anim = card.getAttribute('data-animation');
                if (this.selectedAnimations.has(anim)) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            });
        } else {
            if (this.mixControls) this.mixControls.style.display = 'none';
            this.animCards.forEach(card => {
                card.classList.remove('active');
                if (card.getAttribute('data-animation') === this.currentAnimation) {
                    card.classList.add('active');
                }
            });
        }
    }

    selectAnimation(anim, cardElement) {
        if (this.isMixMode) {
            if (this.selectedAnimations.has(anim)) {
                this.selectedAnimations.delete(anim);
                cardElement.classList.remove('active');
            } else {
                this.selectedAnimations.add(anim);
                cardElement.classList.add('active');
            }
        } else {
            this.currentAnimation = anim;
            this.animCards.forEach(c => c.classList.remove('active'));
            cardElement.classList.add('active');

            this.animationEngine.playAnimation(anim);
        }
    }

    filterByCategory(category) {
        this.animCards.forEach(card => {
            if (category === 'all' || card.getAttribute('data-category') === category) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });
    }

    filterBySearch(query) {
        const term = query.toLowerCase();
        this.animCards.forEach(card => {
            const name = card.querySelector('.anim-name').textContent.toLowerCase();
            const desc = card.querySelector('.anim-desc').textContent.toLowerCase();

            if (name.includes(term) || desc.includes(term)) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });
    }

    playMixedAnimations() {
        console.log('Playing mixed animations:', Array.from(this.selectedAnimations));
    }
}
