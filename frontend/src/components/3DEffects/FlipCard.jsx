import React, { useState } from 'react'
import './FlipCard.css'

/**
 * Componente de tarjeta con efecto 3D Flip
 * Basado en: https://aulab.es/noticia/149/10-increibles-efectos-css-3d
 * Referencia: CodePen 3D Flip examples
 */
function FlipCard({ frontContent, backContent, className = '' }) {
  const [isFlipped, setIsFlipped] = useState(false)

  const handleFlip = (e) => {
    // Solo voltear si el clic no viene de un botón u otro elemento interactivo
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
      e.stopPropagation()
      return
    }
    setIsFlipped(!isFlipped)
  }

  return (
    <div className={`flip-card-container ${className}`}>
      <div 
        className={`flip-card ${isFlipped ? 'flipped' : ''}`}
        onClick={handleFlip}
      >
        <div className="flip-card-front">
          {frontContent}
        </div>
        <div className="flip-card-back">
          {backContent}
        </div>
      </div>
    </div>
  )
}

export default FlipCard

