import React, { useState, useCallback, useRef } from 'react'
import './Shading3D.css'

/**
 * Componente con sombreado 3D usando box-shadows
 * Basado en: https://tympanus.net/Tutorials/3DShadingWithBoxShadows/
 * Referencia: CodePen 3D shading examples
 */
function Shading3D({ children, intensity = 1, className = '' }) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const rafRef = useRef(null)

  const handleMouseMove = useCallback((e) => {
    e.stopPropagation()
    
    // Usar requestAnimationFrame para optimizar las actualizaciones
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
    }
    
    rafRef.current = requestAnimationFrame(() => {
      const rect = e.currentTarget.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2
      
      setMousePosition({ x, y })
    })
  }, [])

  const handleMouseEnter = useCallback((e) => {
    e.stopPropagation()
    setIsHovered(true)
  }, [])

  const handleMouseLeave = useCallback((e) => {
    e.stopPropagation()
    setIsHovered(false)
    setMousePosition({ x: 0, y: 0 })
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const shadowX = mousePosition.x * 20 * intensity
  const shadowY = mousePosition.y * 20 * intensity
  const shadowBlur = isHovered ? 30 : 10
  const shadowSpread = isHovered ? 5 : 0

  return (
    <div
      className={`shading-3d-container ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        '--shadow-x': `${shadowX}px`,
        '--shadow-y': `${shadowY}px`,
        '--shadow-blur': `${shadowBlur}px`,
        '--shadow-spread': `${shadowSpread}px`
      }}
    >
      <div className="shading-3d-content">
        {children}
      </div>
    </div>
  )
}

export default Shading3D

