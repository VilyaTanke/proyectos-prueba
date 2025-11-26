import React, { useRef, useEffect, useState } from 'react'
import { processImageToShapes } from '../../utils/imageProcessing'
import './Logo3D.css'

/**
 * Componente para convertir un logo/imagen en un objeto 3D usando Three.js
 * Rasteriza la imagen, detecta contornos y extruye solo el diseño en 3D
 */
function Logo3D({ imageUrl, svgElement = null, depth = 0.5, onMouseMove }) {
  const containerRef = useRef(null)
  const sceneRef = useRef(null)
  const rendererRef = useRef(null)
  const cameraRef = useRef(null)
  const meshRef = useRef(null)
  const animationIdRef = useRef(null)
  const resizeHandlerRef = useRef(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [currentRotation, setCurrentRotation] = useState({ x: 0, y: 0 })

  // Cargar Three.js
  useEffect(() => {
    const loadThreeJS = () => {
      if (!window.THREE && !document.querySelector('script[src*="three.js"]')) {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
        script.async = true
        script.onload = () => {
          console.log('Three.js cargado para Logo3D')
          if (imageUrl || svgElement) {
            init3DScene()
          }
        }
        script.onerror = () => {
          console.error('Error cargando Three.js')
        }
        document.body.appendChild(script)
      } else if (window.THREE && (imageUrl || svgElement)) {
        init3DScene()
      }
    }

    loadThreeJS()

    return () => {
      // Limpiar al desmontar
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current)
        animationIdRef.current = null
      }
      if (rendererRef.current && containerRef.current) {
        try {
          if (containerRef.current.contains(rendererRef.current.domElement)) {
            containerRef.current.removeChild(rendererRef.current.domElement)
          }
        } catch (e) {
          // Ya fue removido
        }
        if (rendererRef.current) {
          rendererRef.current.dispose()
          rendererRef.current = null
        }
      }
      if (resizeHandlerRef.current) {
        window.removeEventListener('resize', resizeHandlerRef.current)
        resizeHandlerRef.current = null
      }
    }
  }, [imageUrl, svgElement])

  const init3DScene = () => {
    if (!window.THREE || !containerRef.current || (!imageUrl && !svgElement)) {
      return
    }

    const { THREE } = window

    // Limpiar escena anterior
    if (rendererRef.current && containerRef.current) {
      try {
        while (containerRef.current.firstChild) {
          containerRef.current.removeChild(containerRef.current.firstChild)
        }
      } catch (e) {
        // Ignorar errores
      }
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
    cameraRef.current = camera

    // Crear renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    renderer.setPixelRatio(window.devicePixelRatio)
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Procesar imagen o SVG: rasterizar y detectar contornos
    setIsLoaded(false)
    
    // Determinar si es SVG o imagen
    const isSVG = !!svgElement
    const source = imageUrl || svgElement
    
    processImageToShapes(source, {
      thresholdValue: 128,
      simplifyTolerance: 2,
      scale: 3,
      invert: false,
      isSVG: isSVG,
      svgElement: svgElement
    }).then(({ shapes, width, height }) => {
      if (!shapes || shapes.length === 0) {
        console.warn('No se detectaron contornos en la imagen')
        setIsLoaded(true)
        return
      }

      // Cargar textura de la imagen o SVG para aplicar al material
      const textureLoader = new THREE.TextureLoader()
      
      // Si es SVG, crear una textura desde el canvas
      let textureSource = imageUrl
      if (isSVG && svgElement) {
        // Crear una URL de datos desde el SVG
        const svgData = new XMLSerializer().serializeToString(svgElement)
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
        textureSource = URL.createObjectURL(svgBlob)
      }
      
      const loadTexture = (source) => {
        textureLoader.load(
          source,
          (texture) => {
            // Crear grupo para todos los meshes
            const group = new THREE.Group()
            
            // Crear geometría extruida para cada shape detectado
            shapes.forEach((shape, index) => {
              const extrudeSettings = {
                depth: depth,
                bevelEnabled: true,
                bevelThickness: 0.02,
                bevelSize: 0.02,
                bevelSegments: 2,
                steps: 1
              }

              const extrudeGeometry = new THREE.ExtrudeGeometry(shape, extrudeSettings)
              
              // Crear material
              const material = new THREE.MeshStandardMaterial({
                map: texture,
                side: THREE.DoubleSide,
                metalness: 0.4,
                roughness: 0.6,
                color: 0xffffff
              })

              const mesh = new THREE.Mesh(extrudeGeometry, material)
              group.add(mesh)
            })
            
            // Centrar el grupo
            const box = new THREE.Box3().setFromObject(group)
            const center = box.getCenter(new THREE.Vector3())
            group.position.sub(center)
            
            meshRef.current = group
            scene.add(group)
            
            setIsLoaded(true)
            
            // Limpiar URL del blob si se creó
            if (isSVG && textureSource && textureSource.startsWith('blob:')) {
              setTimeout(() => {
                URL.revokeObjectURL(textureSource)
              }, 1000)
            }
            
            // La animación ya está corriendo desde init3DScene
          },
          undefined,
          (error) => {
            console.error('Error cargando textura:', error)
            setIsLoaded(true)
            if (isSVG && textureSource && textureSource.startsWith('blob:')) {
              URL.revokeObjectURL(textureSource)
            }
            
            // Mostrar mensaje de error si es un error de acceso
            if (error && error.message && (error.message.includes('AccessDenied') || error.message.includes('CORS'))) {
              console.warn('Error de acceso denegado al cargar textura. Continuando sin textura...')
            }
          }
        )
      }
      
      loadTexture(textureSource)
    }).catch((error) => {
      console.error('Error procesando imagen:', error)
      setIsLoaded(true)
      
      // Mostrar mensaje de error al usuario
      if (error.message && (error.message.includes('acceso denegado') || error.message.includes('CORS') || error.message.includes('AccessDenied'))) {
        alert('Error: No se puede acceder a la imagen. Por favor, carga una imagen local o verifica que el servidor permita CORS.')
      } else {
        alert(`Error al procesar la imagen: ${error.message || 'Error desconocido'}`)
      }
    })
    
    // Agregar luces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)

    const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight1.position.set(5, 5, 5)
    scene.add(directionalLight1)

    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4)
    directionalLight2.position.set(-5, -5, -5)
    scene.add(directionalLight2)

    // Ajustar tamaño en resize
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return

      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    }

    window.addEventListener('resize', handleResize)
    resizeHandlerRef.current = handleResize

    // Función de animación
    const startAnimation = () => {
      const animate = () => {
        animationIdRef.current = requestAnimationFrame(animate)

        if (meshRef.current) {
          // Rotación suave cuando no hay hover
          if (!isHovered) {
            meshRef.current.rotation.y += 0.005
          } else {
            // Rotación basada en el mouse
            meshRef.current.rotation.y = currentRotation.y * 0.1
            meshRef.current.rotation.x = currentRotation.x * 0.1
          }
        }

        renderer.render(scene, camera)
      }

      animate()
    }

    // Iniciar animación inicial
    startAnimation()
  }

  const handleMouseMove = (e) => {
    if (!containerRef.current || !isLoaded) return

    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const centerX = rect.width / 2
    const centerY = rect.height / 2

    const rotateY = ((x - centerX) / centerX) * 2
    const rotateX = -((y - centerY) / centerY) * 2

    setCurrentRotation({ x: rotateX, y: rotateY })

    if (onMouseMove) {
      onMouseMove({ rotateX, rotateY })
    }
  }

  if (!imageUrl && !svgElement) {
    return (
      <div className="logo3d-placeholder">
        Carga una imagen o texto para convertirla en objeto 3D
      </div>
    )
  }

  return (
    <div
      className="logo3d-container"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setCurrentRotation({ x: 0, y: 0 })
      }}
    >
      {!isLoaded && (
        <div className="logo3d-loading">
          <div className="logo3d-spinner"></div>
          <p>Cargando objeto 3D...</p>
        </div>
      )}
    </div>
  )
}

export default Logo3D

