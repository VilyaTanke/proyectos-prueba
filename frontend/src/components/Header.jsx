import React, { useRef } from 'react'
import { useEnterAnimation } from '../hooks/useAnimation'
import './Header.css'

function Header({ onViewChange, currentView = 'animations', onImageLoad }) {
  const headerRef = useEnterAnimation('slide', 0)
  const fileInputRef = useRef(null)

  const handleLoadImage = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validar que sea una imagen
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecciona un archivo de imagen válido')
        return
      }
      
      // Crear URL local para previsualización
      const imageUrl = URL.createObjectURL(file)
      onImageLoad && onImageLoad(file, imageUrl)
    }
    
    // Resetear el input para permitir cargar el mismo archivo de nuevo
    e.target.value = ''
  }
  
  return (
    <header className="app-header" ref={headerRef}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <div className="header-content">
        <div className="app-title">
          <h1>🎬 Logo Animation Studio</h1>
        </div>
        <div className="header-tools">
          <button
            className={`tool-btn ${currentView === 'animations' ? 'active' : ''}`}
            onClick={() => onViewChange && onViewChange('animations')}
            title="Animaciones CSS"
          >
            <span className="tool-icon">🎬</span>
            <span className="tool-text">Animaciones</span>
          </button>
          <button
            className={`tool-btn ${currentView === 'engines3d' ? 'active' : ''}`}
            onClick={() => onViewChange && onViewChange('engines3d')}
            title="Motores 3D"
          >
            <span className="tool-icon">🚀</span>
            <span className="tool-text">3D Engines</span>
          </button>
          <button 
            className="tool-btn" 
            title="Cargar Imagen"
            onClick={handleLoadImage}
          >
            <span className="tool-icon">📁</span>
            <span className="tool-text">Cargar Imagen</span>
          </button>
          <button className="tool-btn" title="Exportar Video">
            <span className="tool-icon">🎥</span>
            <span className="tool-text">Exportar Video</span>
          </button>
          <button className="tool-btn" title="Exportar GIF">
            <span className="tool-icon">🖼️</span>
            <span className="tool-text">Exportar GIF</span>
          </button>
          <button className="tool-btn" title="Guardar Proyecto">
            <span className="tool-icon">💾</span>
            <span className="tool-text">Guardar</span>
          </button>
          <button className="tool-btn" title="Cargar Proyecto">
            <span className="tool-icon">📂</span>
            <span className="tool-text">Cargar</span>
          </button>
          <button className="tool-btn" title="Crear Logo desde Texto">
            <span className="tool-icon">✏️</span>
            <span className="tool-text">Crear Logo</span>
          </button>
          <button className="tool-btn" title="Reconocer Caracteres del Logo">
            <span className="tool-icon">🔍</span>
            <span className="tool-text">Reconocer</span>
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header

