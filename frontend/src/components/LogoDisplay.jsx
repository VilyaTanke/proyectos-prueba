import React, { useState, useEffect, useRef } from 'react'
import { useEnterAnimation } from '../hooks/useAnimation'
import { createWebAnimation } from '../utils/animations'
import './LogoDisplay.css'

function LogoDisplay({ loadedImage, loadedImageUrl, selectedAnimation }) {
  const [logoLoaded, setLogoLoaded] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const imageRef = useRef(null)
  const animationRef = useRef(null)
  const containerRef = useEnterAnimation('fade', 200)

  useEffect(() => {
    // Cargar logo inicial si no hay imagen cargada
    if (!loadedImage) {
      loadLogo()
    } else {
      setLogoLoaded(true)
    }
  }, [loadedImage])

  useEffect(() => {
    // Aplicar animación cuando se selecciona una
    if (selectedAnimation && imageRef.current) {
      applyAnimation(selectedAnimation)
    }
  }, [selectedAnimation, loadedImageUrl])

  const loadLogo = async () => {
    try {
      // Aquí se cargará el logo desde el backend o archivo local
      setLogoLoaded(true)
    } catch (error) {
      console.error('Error cargando logo:', error)
    }
  }

  const applyAnimation = (animationId) => {
    if (!imageRef.current) return

    // Cancelar animación anterior
    if (animationRef.current) {
      animationRef.current.cancel()
    }

    let keyframes, options

    switch (animationId) {
      case 'flip':
        keyframes = [
          { transform: 'rotateY(0deg) scale(1)' },
          { transform: 'rotateY(180deg) scale(0.9)' },
          { transform: 'rotateY(360deg) scale(1)' }
        ]
        options = { duration: 2000, easing: 'ease-in-out', iterations: 1 }
        break
      case 'reveal':
        keyframes = [
          { clipPath: 'inset(0% 0% 0% 100%)', opacity: 0 },
          { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
        ]
        options = { duration: 1500, easing: 'ease-out', iterations: 1 }
        break
      case 'rotate':
        keyframes = [
          { transform: 'rotate(0deg) scale(1)' },
          { transform: 'rotate(360deg) scale(1)' }
        ]
        options = { duration: 3000, easing: 'linear', iterations: Infinity }
        break
      case 'pulse':
        keyframes = [
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(1.1)', opacity: 0.9 },
          { transform: 'scale(1)', opacity: 1 }
        ]
        options = { duration: 1500, easing: 'ease-in-out', iterations: Infinity }
        break
      case 'wave':
        keyframes = [
          { transform: 'translateY(0px) rotate(0deg)' },
          { transform: 'translateY(-10px) rotate(5deg)' },
          { transform: 'translateY(0px) rotate(0deg)' },
          { transform: 'translateY(10px) rotate(-5deg)' },
          { transform: 'translateY(0px) rotate(0deg)' }
        ]
        options = { duration: 2000, easing: 'ease-in-out', iterations: Infinity }
        break
      case 'bounce':
        keyframes = [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-30px) scale(1.1)' },
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-15px) scale(1.05)' },
          { transform: 'translateY(0) scale(1)' }
        ]
        options = { duration: 2000, easing: 'ease-out', iterations: 1 }
        break
      default:
        keyframes = [
          { opacity: 0, transform: 'scale(0.8)' },
          { opacity: 1, transform: 'scale(1)' }
        ]
        options = { duration: 1000, easing: 'ease-out', iterations: 1 }
    }

    setIsAnimating(true)
    animationRef.current = createWebAnimation(imageRef.current, keyframes, options)
    
    if (animationRef.current) {
      animationRef.current.onfinish = () => {
        setIsAnimating(false)
      }
    }
  }

  const handlePlay = () => {
    if (selectedAnimation) {
      applyAnimation(selectedAnimation)
    } else {
      alert('Por favor, selecciona una animación primero')
    }
  }

  const handleReset = () => {
    if (animationRef.current) {
      animationRef.current.cancel()
      setIsAnimating(false)
    }
    if (imageRef.current) {
      imageRef.current.style.transform = ''
      imageRef.current.style.opacity = ''
      imageRef.current.style.clipPath = ''
    }
  }

  return (
    <div className="logo-section" ref={containerRef}>
      <div className="scene-3d" id="scene3D">
        <div className="logo-container" id="logoContainer">
          <div id="svgContainer" className="svg-container">
            {loadedImageUrl ? (
              <img 
                ref={imageRef}
                src={loadedImageUrl} 
                alt={loadedImage?.name || 'Logo cargado'} 
                style={{ 
                  maxWidth: '100%', 
                  maxHeight: '100%', 
                  objectFit: 'contain',
                  display: 'block',
                  margin: '0 auto'
                }}
                className={isAnimating ? 'animating' : ''}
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
        <button 
          id="playBtn" 
          className="btn"
          onClick={handlePlay}
          disabled={!selectedAnimation || !loadedImageUrl}
        >
          ▶️ Reproducir Animación
        </button>
        <button 
          id="resetBtn" 
          className="btn secondary"
          onClick={handleReset}
        >
          🔄 Resetear
        </button>
      </div>
      {selectedAnimation && (
        <div className="animation-info">
          <p>Animación seleccionada: <strong>{selectedAnimation}</strong></p>
        </div>
      )}
    </div>
  )
}

export default LogoDisplay

