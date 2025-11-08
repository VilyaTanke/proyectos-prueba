/**
 * Servicio de API para comunicación con el backend Django
 */
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Servicio de Proyectos
 */
export const projectService = {
  // Obtener todos los proyectos
  getAll: () => api.get('/projects/'),
  
  // Obtener un proyecto por ID
  getById: (id) => api.get(`/projects/${id}/`),
  
  // Crear un nuevo proyecto
  create: (projectData) => api.post('/projects/', projectData),
  
  // Actualizar un proyecto
  update: (id, projectData) => api.put(`/projects/${id}/`, projectData),
  
  // Eliminar un proyecto
  delete: (id) => api.delete(`/projects/${id}/`),
};

/**
 * Servicio de Animaciones
 */
export const animationService = {
  // Obtener todas las plantillas de animación
  getTemplates: () => api.get('/animations/'),
  
  // Obtener una plantilla por ID
  getTemplateById: (id) => api.get(`/animations/${id}/`),
};

/**
 * Servicio de Procesamiento de Imágenes
 */
export const imageService = {
  // Vectorizar una imagen
  vectorize: (imageFile, method = 'auto') => {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('method', method);
    
    return api.post('/vectorize/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  // Procesar una imagen (filtros, ajustes)
  process: (imageFile, operation, params = {}) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('operation', operation);
    formData.append('params', JSON.stringify(params));
    
    return api.post('/process-image/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

/**
 * Servicio de Generación de Logos
 */
export const logoService = {
  // Generar logo desde texto
  generateFromText: (text, settings = {}) => {
    return api.post('/generate-text-logo/', {
      text,
      settings,
    });
  },
};

export default api;

