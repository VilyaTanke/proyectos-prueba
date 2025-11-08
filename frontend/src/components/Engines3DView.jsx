import React from 'react'
import Engines3DTab from './3DEnginesTab'
import './Engines3DView.css'

/**
 * Vista principal para motores 3D
 * Muestra las galerías de Spline, Three.js y WebGL
 */
function Engines3DView() {
  return (
    <div className="engines-3d-view">
      <div className="engines-header">
        <h2>🚀 Motores 3D para Web</h2>
        <p className="engines-subtitle">
          Explora las diferentes tecnologías para crear experiencias 3D en la web
        </p>
      </div>
      <Engines3DTab />
    </div>
  )
}

export default Engines3DView

