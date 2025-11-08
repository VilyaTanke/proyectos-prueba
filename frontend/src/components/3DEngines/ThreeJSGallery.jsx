import React, { useState, useEffect, useRef } from 'react'
import './ThreeJSGallery.css'

/**
 * Componente de galería para escenas Three.js
 * Three.js es una biblioteca JavaScript para gráficos 3D usando WebGL
 * 
 * Documentación: https://threejs.org/
 * Ejemplos: https://threejs.org/examples/
 */
function ThreeJSGallery({ scenes = [], onSceneSelect }) {
  const [selectedScene, setSelectedScene] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const containerRef = useRef(null)
  const sceneRef = useRef(null)
  const rendererRef = useRef(null)
  const animationIdRef = useRef(null)

  useEffect(() => {
    // Cargar Three.js si no está cargado y no hay otro script cargándose
    if (!window.THREE && !document.querySelector('script[src*="three.js"]')) {
      const script = document.createElement('script')
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
      script.async = true
      script.onload = () => {
        console.log('Three.js cargado')
      }
      script.onerror = () => {
        console.error('Error cargando Three.js')
      }
      document.body.appendChild(script)
    }

    return () => {
      // Limpiar animación al desmontar
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current)
      }
      if (rendererRef.current) {
        rendererRef.current.dispose()
      }
    }
  }, [])

  const handleSceneSelect = (scene) => {
    setSelectedScene(scene)
    setIsLoading(true)
    onSceneSelect && onSceneSelect(scene)
    
    // Inicializar escena Three.js
    setTimeout(() => {
      initThreeJSScene(scene)
    }, 100)
  }

  const initThreeJSScene = (sceneConfig) => {
    if (!window.THREE || !containerRef.current) {
      setIsLoading(false)
      return
    }

    const { THREE } = window

    // Limpiar escena anterior
    if (rendererRef.current) {
      containerRef.current.removeChild(rendererRef.current.domElement)
      rendererRef.current.dispose()
    }

    // Crear escena
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x1a1a2e)
    sceneRef.current = scene

    // Crear cámara
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    )
    camera.position.z = 5

    // Crear renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    renderer.setPixelRatio(window.devicePixelRatio)
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Crear geometría según el tipo de escena
    let geometry, material, mesh

    switch (sceneConfig.type) {
      case 'cube':
        geometry = new THREE.BoxGeometry(2, 2, 2)
        material = new THREE.MeshStandardMaterial({ 
          color: 0x00d4ff,
          metalness: 0.7,
          roughness: 0.3
        })
        mesh = new THREE.Mesh(geometry, material)
        break
      case 'sphere':
        geometry = new THREE.SphereGeometry(1.5, 32, 32)
        material = new THREE.MeshStandardMaterial({ 
          color: 0x00d4ff,
          metalness: 0.7,
          roughness: 0.3
        })
        mesh = new THREE.Mesh(geometry, material)
        break
      case 'torus':
        geometry = new THREE.TorusGeometry(1.5, 0.5, 16, 100)
        material = new THREE.MeshStandardMaterial({ 
          color: 0x00d4ff,
          metalness: 0.7,
          roughness: 0.3
        })
        mesh = new THREE.Mesh(geometry, material)
        break
      default:
        geometry = new THREE.BoxGeometry(2, 2, 2)
        material = new THREE.MeshStandardMaterial({ color: 0x00d4ff })
        mesh = new THREE.Mesh(geometry, material)
    }

    scene.add(mesh)

    // Agregar luces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(5, 5, 5)
    scene.add(directionalLight)

    // Animación
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate)

      if (mesh) {
        mesh.rotation.x += 0.01
        mesh.rotation.y += 0.01
      }

      renderer.render(scene, camera)
    }

    animate()
    setIsLoading(false)

    // Ajustar tamaño en resize
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return

      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }

  return (
    <div className="threejs-gallery">
      <div className="threejs-gallery-header">
        <h3>🎲 Galería Three.js</h3>
        <p className="threejs-description">
          Escenas 3D renderizadas con Three.js y WebGL
        </p>
      </div>

      <div className="threejs-scenes-list">
        {scenes.map((scene, index) => (
          <div
            key={index}
            className={`threejs-scene-card ${selectedScene?.id === scene.id ? 'active' : ''}`}
            onClick={() => handleSceneSelect(scene)}
          >
            <div className="threejs-scene-preview">
              <div className="threejs-placeholder">{scene.icon || '🎲'}</div>
            </div>
            <div className="threejs-scene-info">
              <h4>{scene.name}</h4>
              <p>{scene.description}</p>
              <span className="threejs-type">{scene.type}</span>
            </div>
          </div>
        ))}
      </div>

      {selectedScene && (
        <div className="threejs-viewer">
          <div className="threejs-viewer-header">
            <h4>{selectedScene.name}</h4>
            <button 
              className="threejs-close-btn"
              onClick={() => {
                setSelectedScene(null)
                if (animationIdRef.current) {
                  cancelAnimationFrame(animationIdRef.current)
                }
              }}
            >
              ✕
            </button>
          </div>
          <div className="threejs-viewer-content" ref={containerRef}>
            {isLoading && (
              <div className="threejs-loading">
                <div className="threejs-spinner"></div>
                <p>Inicializando Three.js...</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default ThreeJSGallery

