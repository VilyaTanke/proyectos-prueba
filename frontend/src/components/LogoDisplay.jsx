import React, { useState, useEffect } from 'react'
import { useLogoAnimation } from '../hooks/useEventAnimation'
import { useEnterAnimation } from '../hooks/useAnimation'
import './LogoDisplay.css'

function LogoDisplay({ loadedImage, loadedImageUrl }) {
  const [logoLoaded, setLogoLoaded] = useState(false)
  const logoRef = useLogoAnimation('subtle', 'mount')
  const containerRef = useEnterAnimation('fade', 200)

  useEffect(() => {
    // Cargar logo inicial si no hay imagen cargada
    if (!loadedImage) {
      loadLogo()
    } else {
      setLogoLoaded(true)
    }
  }, [loadedImage])

  const loadLogo = async () => {
    try {
      // Aquí se cargará el logo desde el backend o archivo local
      setLogoLoaded(true)
    } catch (error) {
      console.error('Error cargando logo:', error)
    }
  }

  return (
    <div className="logo-section" ref={containerRef}>
      <div className="scene-3d" id="scene3D">
        <div className="logo-container" id="logoContainer">
          <div id="svgContainer" className="svg-container" ref={logoRef.elementRef}>
            {loadedImageUrl ? (
              <img 
                src={loadedImageUrl} 
                alt={loadedImage?.name || 'Logo cargado'} 
                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
              />
            ) : logoLoaded ? (
              <svg width="400" height="400" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
                <text x="200" y="200" textAnchor="middle" dominantBaseline="middle" 
                      fill="#00d4ff" fontSize="60" fontFamily="Arial, sans-serif">
                  Logo Animation Studio
                </text>
              </svg>
            ) : (
              <div className="loading">Cargando logo...</div>
            )}
          </div>
        </div>
      </div>
      
      <div className="controls">
        <button id="playBtn" className="btn">▶️ Reproducir Animación</button>
        <button id="resetBtn" className="btn secondary">🔄 Resetear</button>
      </div>
    </div>
  )
}

export default LogoDisplay

