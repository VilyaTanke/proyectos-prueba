import React, { useRef, useEffect, useState, useMemo } from 'react'
import './Extrusion3D.css'

/**
 * Componente para crear efecto de extrusión 3D de una imagen
 * Crea múltiples capas desplazadas en el eje Z para simular profundidad
 * Solo aplica la extrusión al diseño visible, sin áreas transparentes
 */
function Extrusion3D({ imageUrl, depth = 50, layers = 20, rotationX = 0, rotationY = 0, onMouseMove }) {
  const wrapperRef = useRef(null)
  const imageRef = useRef(null)
  const [isHovered, setIsHovered] = useState(false)
  const [currentRotation, setCurrentRotation] = useState({ x: rotationX, y: rotationY })
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })

  // Cargar imagen para obtener dimensiones reales
  useEffect(() => {
    if (!imageUrl) return

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      setImageSize({ width: img.naturalWidth, height: img.naturalHeight })
    }
    img.src = imageUrl
  }, [imageUrl])

  // Generar las capas de extrusión
  const extrusionLayers = useMemo(() => {
    if (!imageUrl) return []
    
    return Array.from({ length: layers }, (_, i) => ({
      id: i,
      z: (-depth / 2) + (depth / layers) * i,
      opacity: 0.8 + (0.2 * (i / layers))
    }))
  }, [imageUrl, depth, layers])

  useEffect(() => {
    if (wrapperRef.current) {
      wrapperRef.current.style.transform = `rotateX(${currentRotation.x}deg) rotateY(${currentRotation.y}deg)`
    }
  }, [currentRotation])

  const handleMouseMove = (e) => {
    if (!wrapperRef.current) return
    
    const rect = wrapperRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    
    const rotateY = ((x - centerX) / centerX) * 20
    const rotateX = -((y - centerY) / centerY) * 20
    
    setCurrentRotation({ x: rotateX, y: rotateY })
    
    if (onMouseMove) {
      onMouseMove({ rotateX, rotateY })
    }
  }

  const handleMouseLeave = () => {
    setCurrentRotation({ x: rotationX, y: rotationY })
    setIsHovered(false)
  }

  if (!imageUrl) {
    return <div className="extrusion-placeholder">Carga una imagen para ver la extrusión 3D</div>
  }

  return (
    <div 
      className="extrusion-3d-container"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        ref={wrapperRef}
        className="extrusion-3d-wrapper"
        style={{
          transformStyle: 'preserve-3d',
          transition: isHovered ? 'none' : 'transform 0.3s ease-out',
          width: 'fit-content',
          height: 'fit-content',
          minWidth: imageSize.width > 0 ? `${Math.min(imageSize.width, 500)}px` : '500px',
          minHeight: imageSize.height > 0 ? `${Math.min(imageSize.height, 500)}px` : '500px'
        }}
      >
        {extrusionLayers.map((layer) => (
          <div
            key={layer.id}
            className="extrusion-layer"
            style={{
              transform: `translate(-50%, -50%) translateZ(${layer.z}px)`,
              opacity: layer.opacity
            }}
          >
            <img 
              ref={layer.id === 0 ? imageRef : null}
              src={imageUrl} 
              alt={`Extruded layer ${layer.id}`}
              className="extrusion-image"
              style={{
                width: 'auto',
                height: 'auto',
                maxWidth: '500px',
                maxHeight: '500px',
                objectFit: 'contain',
                display: 'block',
                pointerEvents: 'none',
                imageRendering: 'auto'
              }}
              onLoad={(e) => {
                if (layer.id === 0 && e.target.naturalWidth > 0) {
                  const img = e.target
                  setImageSize({ 
                    width: img.offsetWidth || img.naturalWidth, 
                    height: img.offsetHeight || img.naturalHeight 
                  })
                }
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export default Extrusion3D

