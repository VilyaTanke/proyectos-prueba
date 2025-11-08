import React, { useState, useEffect, useRef } from 'react'
import './MeshyGallery.css'

/**
 * Componente de galería para modelos 3D generados con Meshy.ai
 * Meshy.ai es una plataforma de IA que genera modelos 3D desde texto e imágenes
 * 
 * Documentación: https://www.meshy.ai/
 * API: https://docs.meshy.ai/
 */
function MeshyGallery({ models = [], onModelSelect, apiKey }) {
  const [selectedModel, setSelectedModel] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationPrompt, setGenerationPrompt] = useState('')
  const [generationType, setGenerationType] = useState('text') // 'text' o 'image'
  const [uploadedImage, setUploadedImage] = useState(null)
  const viewerRef = useRef(null)

  useEffect(() => {
    // Cargar Three.js para visualización si no está cargado
    if (!window.THREE && viewerRef.current) {
      const script = document.createElement('script')
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
      script.async = true
      script.onload = () => {
        console.log('Three.js cargado para Meshy viewer')
      }
      document.body.appendChild(script)
    }
  }, [])

  const handleModelSelect = (model) => {
    setSelectedModel(model)
    setIsLoading(true)
    onModelSelect && onModelSelect(model)
    
    // Cargar modelo 3D
    setTimeout(() => {
      load3DModel(model)
    }, 100)
  }

  const load3DModel = async (model) => {
    if (!window.THREE || !viewerRef.current || !model.url) {
      setIsLoading(false)
      return
    }

    const { THREE } = window

    // Limpiar viewer anterior
    while (viewerRef.current.firstChild) {
      viewerRef.current.removeChild(viewerRef.current.firstChild)
    }

    // Crear escena
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x1a1a2e)

    // Crear cámara
    const camera = new THREE.PerspectiveCamera(
      75,
      viewerRef.current.clientWidth / viewerRef.current.clientHeight,
      0.1,
      1000
    )
    camera.position.z = 5

    // Crear renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(viewerRef.current.clientWidth, viewerRef.current.clientHeight)
    renderer.setPixelRatio(window.devicePixelRatio)
    viewerRef.current.appendChild(renderer.domElement)

    // Cargar modelo GLB/GLTF
    const loader = new THREE.GLTFLoader()
    
    try {
      const gltf = await loader.loadAsync(model.url)
      scene.add(gltf.scene)

      // Agregar luces
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
      scene.add(ambientLight)

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
      directionalLight.position.set(5, 5, 5)
      scene.add(directionalLight)

      // Animación
      const animate = () => {
        requestAnimationFrame(animate)
        if (gltf.scene) {
          gltf.scene.rotation.y += 0.01
        }
        renderer.render(scene, camera)
      }
      animate()

      setIsLoading(false)
    } catch (error) {
      console.error('Error cargando modelo Meshy:', error)
      setIsLoading(false)
    }
  }

  const handleGenerate = async () => {
    if (!apiKey) {
      alert('Se requiere API key de Meshy.ai')
      return
    }

    setIsGenerating(true)

    try {
      const endpoint = generationType === 'text' 
        ? 'https://api.meshy.ai/v2/text-to-3d'
        : 'https://api.meshy.ai/v2/image-to-3d'

      const formData = new FormData()
      
      if (generationType === 'text') {
        formData.append('prompt', generationPrompt)
      } else {
        if (!uploadedImage) {
          alert('Por favor sube una imagen')
          setIsGenerating(false)
          return
        }
        formData.append('image', uploadedImage)
        formData.append('prompt', generationPrompt || 'Convert this image to 3D')
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`
        },
        body: formData
      })

      if (!response.ok) {
        throw new Error('Error generando modelo 3D')
      }

      const data = await response.json()
      
      // Agregar modelo a la lista
      const newModel = {
        id: data.id || Date.now().toString(),
        name: generationPrompt || 'Modelo generado',
        description: `Generado con ${generationType === 'text' ? 'texto' : 'imagen'}`,
        url: data.model_url || data.url,
        thumbnail: data.thumbnail_url,
        type: generationType
      }

      models.push(newModel)
      setGenerationPrompt('')
      setUploadedImage(null)
      alert('Modelo 3D generado exitosamente!')
    } catch (error) {
      console.error('Error generando modelo:', error)
      alert('Error generando modelo 3D. Verifica tu API key.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setUploadedImage(file)
      setGenerationType('image')
    }
  }

  return (
    <div className="meshy-gallery">
      <div className="meshy-gallery-header">
        <h3>🤖 Galería Meshy.ai</h3>
        <p className="meshy-description">
          Genera modelos 3D desde texto o imágenes usando IA
        </p>
      </div>

      {/* Generador de modelos */}
      <div className="meshy-generator">
        <div className="meshy-generator-tabs">
          <button
            className={`meshy-tab ${generationType === 'text' ? 'active' : ''}`}
            onClick={() => setGenerationType('text')}
          >
            📝 Texto a 3D
          </button>
          <button
            className={`meshy-tab ${generationType === 'image' ? 'active' : ''}`}
            onClick={() => setGenerationType('image')}
          >
            🖼️ Imagen a 3D
          </button>
        </div>

        <div className="meshy-generator-content">
          {generationType === 'text' ? (
            <div className="meshy-text-input">
              <label>Prompt de texto:</label>
              <textarea
                value={generationPrompt}
                onChange={(e) => setGenerationPrompt(e.target.value)}
                placeholder="Ej: A red sports car, high quality 3D model"
                rows={3}
              />
            </div>
          ) : (
            <div className="meshy-image-input">
              <label>Subir imagen:</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              />
              {uploadedImage && (
                <div className="meshy-image-preview">
                  <img 
                    src={URL.createObjectURL(uploadedImage)} 
                    alt="Preview" 
                  />
                </div>
              )}
              <label>Prompt adicional (opcional):</label>
              <textarea
                value={generationPrompt}
                onChange={(e) => setGenerationPrompt(e.target.value)}
                placeholder="Describe el estilo o detalles adicionales..."
                rows={2}
              />
            </div>
          )}

          <button
            className="meshy-generate-btn"
            onClick={handleGenerate}
            disabled={isGenerating || (!generationPrompt && !uploadedImage)}
          >
            {isGenerating ? '⏳ Generando...' : '✨ Generar Modelo 3D'}
          </button>
        </div>
      </div>

      {/* Lista de modelos */}
      <div className="meshy-models-list">
        {models.map((model, index) => (
          <div
            key={index}
            className={`meshy-model-card ${selectedModel?.id === model.id ? 'active' : ''}`}
            onClick={() => handleModelSelect(model)}
          >
            <div className="meshy-model-preview">
              {model.thumbnail ? (
                <img src={model.thumbnail} alt={model.name} />
              ) : (
                <div className="meshy-placeholder">3D</div>
              )}
            </div>
            <div className="meshy-model-info">
              <h4>{model.name}</h4>
              <p>{model.description}</p>
              <span className="meshy-type">{model.type}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Viewer de modelo */}
      {selectedModel && (
        <div className="meshy-viewer">
          <div className="meshy-viewer-header">
            <h4>{selectedModel.name}</h4>
            <button 
              className="meshy-close-btn"
              onClick={() => setSelectedModel(null)}
            >
              ✕
            </button>
          </div>
          <div className="meshy-viewer-content" ref={viewerRef}>
            {isLoading && (
              <div className="meshy-loading">
                <div className="meshy-spinner"></div>
                <p>Cargando modelo 3D...</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default MeshyGallery

