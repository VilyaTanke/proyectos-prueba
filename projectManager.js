// Gestor de Proyectos - Guardado y Carga
class ProjectManager {
    constructor() {
        this.currentProject = null;
        this.storageKey = 'logoAnimationProjects';
    }
    
    // Guardar proyecto
    saveProject(projectName, projectData) {
        const project = {
            name: projectName,
            data: projectData,
            timestamp: new Date().toISOString(),
            version: '2.0.0'
        };
        
        // Guardar en localStorage
        const projects = this.getAllProjects();
        projects[projectName] = project;
        localStorage.setItem(this.storageKey, JSON.stringify(projects));
        
        // También ofrecer descarga como archivo
        this.downloadProject(project);
        
        return project;
    }
    
    // Cargar proyecto
    loadProject(projectName) {
        const projects = this.getAllProjects();
        if (projects[projectName]) {
            this.currentProject = projects[projectName];
            return projects[projectName];
        }
        return null;
    }
    
    // Obtener todos los proyectos
    getAllProjects() {
        const stored = localStorage.getItem(this.storageKey);
        return stored ? JSON.parse(stored) : {};
    }
    
    // Eliminar proyecto
    deleteProject(projectName) {
        const projects = this.getAllProjects();
        delete projects[projectName];
        localStorage.setItem(this.storageKey, JSON.stringify(projects));
    }
    
    // Descargar proyecto como archivo JSON
    downloadProject(project) {
        const dataStr = JSON.stringify(project, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.name || 'project'}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
    }
    
    // Cargar proyecto desde archivo
    async loadProjectFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const project = JSON.parse(e.target.result);
                    this.currentProject = project;
                    resolve(project);
                } catch (error) {
                    reject(new Error('Archivo de proyecto inválido'));
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }
    
    // Obtener datos del proyecto actual
    getCurrentProjectData() {
        return {
            animation: currentAnimation,
            selectedAnimations: Array.from(selectedAnimations),
            isMixMode: isMixMode,
            properties: {
                duration: parseFloat(document.getElementById('durationSlider')?.value || 2),
                delay: parseFloat(document.getElementById('delaySlider')?.value || 0),
                iterations: document.getElementById('iterationSelect')?.value || '1',
                easing: document.getElementById('easingSelect')?.value || 'ease',
                scale: parseFloat(document.getElementById('scaleSlider')?.value || 1),
                rotation: parseFloat(document.getElementById('rotationSlider')?.value || 0),
                opacity: parseFloat(document.getElementById('opacitySlider')?.value || 1),
                backgroundColor: document.getElementById('bgColorPicker')?.value || '#1a1a2e'
            },
            logo: {
                svg: document.getElementById('svgContainer')?.innerHTML || '',
                image: imageEditor.currentImage ? imageEditor.getImageDataURL() : null
            }
        };
    }
    
    // Aplicar datos del proyecto
    applyProjectData(projectData) {
        if (!projectData || !projectData.data) return;
        
        const data = projectData.data;
        
        // Restaurar animación
        if (data.animation) {
            currentAnimation = data.animation;
            const animCard = document.querySelector(`[data-animation="${data.animation}"]`);
            if (animCard) {
                document.querySelectorAll('.anim-card').forEach(c => c.classList.remove('active'));
                animCard.classList.add('active');
            }
        }
        
        // Restaurar propiedades
        if (data.properties) {
            const props = data.properties;
            if (document.getElementById('durationSlider')) document.getElementById('durationSlider').value = props.duration || 2;
            if (document.getElementById('delaySlider')) document.getElementById('delaySlider').value = props.delay || 0;
            if (document.getElementById('iterationSelect')) document.getElementById('iterationSelect').value = props.iterations || '1';
            if (document.getElementById('easingSelect')) document.getElementById('easingSelect').value = props.easing || 'ease';
            if (document.getElementById('scaleSlider')) document.getElementById('scaleSlider').value = props.scale || 1;
            if (document.getElementById('rotationSlider')) document.getElementById('rotationSlider').value = props.rotation || 0;
            if (document.getElementById('opacitySlider')) document.getElementById('opacitySlider').value = props.opacity || 1;
            if (document.getElementById('bgColorPicker')) document.getElementById('bgColorPicker').value = props.backgroundColor || '#1a1a2e';
            
            // Actualizar valores mostrados
            this.updatePropertyValues();
            
            // Aplicar color de fondo
            if (props.backgroundColor) {
                document.body.style.background = props.backgroundColor;
            }
        }
        
        // Restaurar logo
        if (data.logo) {
            if (data.logo.svg) {
                document.getElementById('svgContainer').innerHTML = data.logo.svg;
            }
            if (data.logo.image) {
                const img = new Image();
                img.onload = () => {
                    imageEditor.loadImageFromDataURL(data.logo.image);
                };
                img.src = data.logo.image;
            }
        }
    }
    
    // Actualizar valores de propiedades mostrados
    updatePropertyValues() {
        const durationValue = document.getElementById('durationValue');
        const delayValue = document.getElementById('delayValue');
        const scaleValue = document.getElementById('scaleValue');
        const rotationValue = document.getElementById('rotationValue');
        const opacityValue = document.getElementById('opacityValue');
        
        if (durationValue) {
            const slider = document.getElementById('durationSlider');
            durationValue.textContent = `${slider?.value || 2.0}s`;
        }
        if (delayValue) {
            const slider = document.getElementById('delaySlider');
            delayValue.textContent = `${slider?.value || 0.0}s`;
        }
        if (scaleValue) {
            const slider = document.getElementById('scaleSlider');
            scaleValue.textContent = `${slider?.value || 1.0}x`;
        }
        if (rotationValue) {
            const slider = document.getElementById('rotationSlider');
            rotationValue.textContent = `${slider?.value || 0}°`;
        }
        if (opacityValue) {
            const slider = document.getElementById('opacitySlider');
            opacityValue.textContent = `${Math.round((slider?.value || 1) * 100)}%`;
        }
    }
}

// Instancia global del project manager
const projectManager = new ProjectManager();

