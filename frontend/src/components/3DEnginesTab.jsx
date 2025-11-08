import React, { useState } from 'react'
import { SplineGallery, ThreeJSGallery, WebGLGallery, MeshyGallery } from './3DEngines'
import './3DEnginesTab.css'

/**
 * Componente de pestaña para motores 3D
 * Permite cambiar entre Spline, Three.js y WebGL
 */
function Engines3DTab() {
  const [activeTab, setActiveTab] = useState('spline')

  // Escenas de ejemplo para Spline
  const splineScenes = [
    {
      id: 'spline1',
      name: 'Escena Interactiva',
      description: 'Escena 3D creada con Spline',
      url: 'https://my.spline.design/example',
      thumbnail: null
    }
  ]

  // Escenas de ejemplo para Three.js
  const threeJSScenes = [
    {
      id: 'cube',
      name: 'Cubo 3D',
      description: 'Cubo rotando con iluminación estándar',
      type: 'cube',
      icon: '🎲'
    },
    {
      id: 'sphere',
      name: 'Esfera 3D',
      description: 'Esfera con materiales metalizados',
      type: 'sphere',
      icon: '🌐'
    },
    {
      id: 'torus',
      name: 'Toro 3D',
      description: 'Toro con animación suave',
      type: 'torus',
      icon: '🍩'
    }
  ]

  // Escenas de ejemplo para WebGL
  const webGLScenes = [
    {
      id: 'triangle',
      name: 'Triángulo WebGL',
      description: 'Renderizado básico con shaders personalizados',
      type: 'triangle',
      icon: '⚡'
    },
    {
      id: 'square',
      name: 'Cuadrado WebGL',
      description: 'Cuadrado con transformaciones 3D',
      type: 'square',
      icon: '⬜'
    }
  ]

  return (
    <div className="engines-3d-tab">
      <div className="engines-tabs">
        <button
          className={`engine-tab ${activeTab === 'spline' ? 'active' : ''}`}
          onClick={() => setActiveTab('spline')}
        >
          <span className="engine-icon">🎨</span>
          <span className="engine-name">Spline</span>
        </button>
        <button
          className={`engine-tab ${activeTab === 'threejs' ? 'active' : ''}`}
          onClick={() => setActiveTab('threejs')}
        >
          <span className="engine-icon">🎲</span>
          <span className="engine-name">Three.js</span>
        </button>
        <button
          className={`engine-tab ${activeTab === 'webgl' ? 'active' : ''}`}
          onClick={() => setActiveTab('webgl')}
        >
          <span className="engine-icon">⚡</span>
          <span className="engine-name">WebGL</span>
        </button>
        <button
          className={`engine-tab ${activeTab === 'meshy' ? 'active' : ''}`}
          onClick={() => setActiveTab('meshy')}
        >
          <span className="engine-icon">🤖</span>
          <span className="engine-name">Meshy.ai</span>
        </button>
      </div>

      <div className="engines-content">
        {activeTab === 'spline' && (
          <SplineGallery
            scenes={splineScenes}
            onSceneSelect={(scene) => console.log('Spline scene selected:', scene)}
          />
        )}
        {activeTab === 'threejs' && (
          <ThreeJSGallery
            scenes={threeJSScenes}
            onSceneSelect={(scene) => console.log('Three.js scene selected:', scene)}
          />
        )}
        {activeTab === 'webgl' && (
          <WebGLGallery
            scenes={webGLScenes}
            onSceneSelect={(scene) => console.log('WebGL scene selected:', scene)}
          />
        )}
        {activeTab === 'meshy' && (
          <MeshyGallery
            models={[]}
            onModelSelect={(model) => console.log('Meshy model selected:', model)}
            apiKey={process.env.REACT_APP_MESHY_API_KEY || ''}
          />
        )}
      </div>
    </div>
  )
}

export default Engines3DTab

