import { SVGManager } from './SVGManager.js';
import { AnimationEngine } from '../animations/AnimationEngine.js';
import { UIManager } from '../ui/UIManager.js';
import { vectorizeLogoAdvanced } from '../utils/Vectorizer.js';

export class App {
    constructor() {
        this.svgManager = null;
        this.animationEngine = null;
        this.uiManager = null;
    }

    init() {
        console.log('Inicializando Logo Animation Studio...');

        // Initialize Core Components
        this.svgManager = new SVGManager('svgContainer', 'svgObject');
        const logoContainer = document.getElementById('logoContainer');
        this.animationEngine = new AnimationEngine(logoContainer, this.svgManager);
        this.uiManager = new UIManager(this.animationEngine);

        // Load initial SVG
        this.svgManager.loadSVGLogo();

        // Expose vectorizer globally if needed for legacy support or console use
        window.vectorizeLogoAdvanced = vectorizeLogoAdvanced;

        console.log('Logo Animation Studio inicializado correctamente.');
    }
}
