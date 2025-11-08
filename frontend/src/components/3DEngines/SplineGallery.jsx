import React, { useState, useEffect, useRef } from 'react'
import './SplineGallery.css'

/**
 * Componente de galería para escenas Spline 3D
 * Spline es una herramienta de diseño 3D que permite crear escenas interactivas
 * 
 * Documentación: https://spline.design/
 * API: https://docs.spline.design/
 */
function SplineGallery({ scenes = [], onSceneSelect }) {
  const [selectedScene, setSelectedScene] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    // Cargar script de Spline si no está cargado y no hay otro script cargándose
    if (!window.Spline && !document.querySelector('script[src*="splinetool"]')) {
      const script = document.createElement('script')
      script.src = 'https://unpkg.com/@splinetool/runtime@1.0.0/build/runtime.js'
      script.async = true
      script.onload = () => {
        console.log('Spline runtime cargado')
      }
      script.onerror = () => {
        console.error('Error cargando Spline runtime')
      }
      document.body.appendChild(script)
    }
  }, [])

  const handleSceneSelect = (scene) => {
    setSelectedScene(scene)
    setIsLoading(true)
    onSceneSelect && onSceneSelect(scene)
    
    // Simular carga de escena
    setTimeout(() => {
      setIsLoading(false)
    }, 1000)
  }

  const loadSplineScene = (sceneUrl) => {
    if (!window.Spline || !containerRef.current) return

    // Limpiar contenedor anterior
    containerRef.current.innerHTML = ''

    // Crear aplicación Spline
    const app = new window.Spline.Application()
    app.load(sceneUrl).then(() => {
      containerRef.current.appendChild(app.canvas)
      setIsLoading(false)
    }).catch(error => {
      console.error('Error cargando escena Spline:', error)
      setIsLoading(false)
    })
  }

  return (
    <div className="spline-gallery">
      <div className="spline-gallery-header">
        <h3>🎨 Galería Spline 3D</h3>
        <p className="spline-description">
          Escenas 3D interactivas creadas con Spline
        </p>
      </div>

      <div className="spline-scenes-list">
        {scenes.map((scene, index) => (
          <div
            key={index}
            className={`spline-scene-card ${selectedScene?.id === scene.id ? 'active' : ''}`}
            onClick={() => handleSceneSelect(scene)}
          >
            <div className="spline-scene-preview">
              {scene.thumbnail ? (
                <img src={scene.thumbnail} alt={scene.name} />
              ) : (
                <div className="spline-placeholder">3D</div>
              )}
            </div>
            <div className="spline-scene-info">
              <h4>{scene.name}</h4>
              <p>{scene.description}</p>
            </div>
          </div>
        ))}
      </div>

      {selectedScene && (
        <div className="spline-viewer">
          <div className="spline-viewer-header">
            <h4>{selectedScene.name}</h4>
            <button 
              className="spline-close-btn"
              onClick={() => setSelectedScene(null)}
            >
              ✕
            </button>
          </div>
          <div className="spline-viewer-content" ref={containerRef}>
            {isLoading && (
              <div className="spline-loading">
                <div className="spline-spinner"></div>
                <p>Cargando escena 3D...</p>
              </div>
            )}
            {!isLoading && selectedScene.url && (
              <iframe
                src={selectedScene.url}
                title={selectedScene.name}
                className="spline-iframe"
                allow="fullscreen"
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default SplineGallery

