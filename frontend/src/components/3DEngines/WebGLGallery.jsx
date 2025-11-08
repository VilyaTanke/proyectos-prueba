import React, { useState, useEffect, useRef } from 'react'
import './WebGLGallery.css'

/**
 * Componente de galería para escenas WebGL
 * WebGL es una API de bajo nivel para renderizado 3D en el navegador
 * 
 * Documentación: https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API
 * Tutoriales: https://webglfundamentals.org/
 */
function WebGLGallery({ scenes = [], onSceneSelect }) {
  const [selectedScene, setSelectedScene] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const canvasRef = useRef(null)
  const glRef = useRef(null)
  const animationIdRef = useRef(null)

  useEffect(() => {
    return () => {
      // Limpiar animación al desmontar
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current)
      }
    }
  }, [])

  const handleSceneSelect = (scene) => {
    setSelectedScene(scene)
    setIsLoading(true)
    onSceneSelect && onSceneSelect(scene)
    
    // Inicializar escena WebGL
    setTimeout(() => {
      initWebGLScene(scene)
    }, 100)
  }

  const initWebGLScene = (sceneConfig) => {
    if (!canvasRef.current) {
      setIsLoading(false)
      return
    }

    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')

    if (!gl) {
      console.error('WebGL no está disponible')
      setIsLoading(false)
      return
    }

    glRef.current = gl

    // Configurar viewport
    gl.viewport(0, 0, canvas.width, canvas.height)

    // Shaders básicos
    const vertexShaderSource = `
      attribute vec4 a_position;
      uniform mat4 u_matrix;
      void main() {
        gl_Position = u_matrix * a_position;
      }
    `

    const fragmentShaderSource = `
      precision mediump float;
      uniform vec4 u_color;
      void main() {
        gl_FragColor = u_color;
      }
    `

    // Crear shaders
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource)
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource)

    if (!vertexShader || !fragmentShader) {
      setIsLoading(false)
      return
    }

    // Crear programa
    const program = createProgram(gl, vertexShader, fragmentShader)
    if (!program) {
      setIsLoading(false)
      return
    }

    // Obtener ubicaciones
    const positionLocation = gl.getAttribLocation(program, 'a_position')
    const colorLocation = gl.getUniformLocation(program, 'u_color')
    const matrixLocation = gl.getUniformLocation(program, 'u_matrix')

    // Crear geometría según el tipo
    let positions
    let indices

    switch (sceneConfig.type) {
      case 'triangle':
        positions = new Float32Array([
          0, 0.5, 0,
          -0.5, -0.5, 0,
          0.5, -0.5, 0
        ])
        indices = new Uint16Array([0, 1, 2])
        break
      case 'square':
        positions = new Float32Array([
          -0.5, -0.5, 0,
          0.5, -0.5, 0,
          0.5, 0.5, 0,
          -0.5, 0.5, 0
        ])
        indices = new Uint16Array([0, 1, 2, 0, 2, 3])
        break
      default:
        positions = new Float32Array([
          -0.5, -0.5, 0,
          0.5, -0.5, 0,
          0, 0.5, 0
        ])
        indices = new Uint16Array([0, 1, 2])
    }

    // Crear buffers
    const positionBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)

    const indexBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)

    // Matriz de proyección
    const projectionMatrix = createProjectionMatrix(canvas.width, canvas.height)

    let rotation = 0

    // Función de renderizado
    const render = () => {
      rotation += 0.02

      // Limpiar canvas
      gl.clearColor(0.1, 0.1, 0.18, 1.0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

      // Usar programa
      gl.useProgram(program)

      // Configurar atributos
      gl.enableVertexAttribArray(positionLocation)
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
      gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 0, 0)

      // Matriz de transformación
      const matrix = multiplyMatrices(
        projectionMatrix,
        createRotationMatrix(rotation)
      )

      // Configurar uniformes
      gl.uniformMatrix4fv(matrixLocation, false, matrix)
      gl.uniform4f(colorLocation, 0, 0.83, 1, 1) // Color cyan

      // Dibujar
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer)
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)

      animationIdRef.current = requestAnimationFrame(render)
    }

    // Ajustar tamaño del canvas
    const resizeCanvas = () => {
      if (!canvas) return

      const displayWidth = canvas.clientWidth
      const displayHeight = canvas.clientHeight

      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth
        canvas.height = displayHeight
        gl.viewport(0, 0, canvas.width, canvas.height)
      }
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    render()
    setIsLoading(false)

    return () => {
      window.removeEventListener('resize', resizeCanvas)
    }
  }

  // Funciones auxiliares para WebGL
  const createShader = (gl, type, source) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Error compilando shader:', gl.getShaderInfoLog(shader))
      gl.deleteShader(shader)
      return null
    }

    return shader
  }

  const createProgram = (gl, vertexShader, fragmentShader) => {
    const program = gl.createProgram()
    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Error linkeando programa:', gl.getProgramInfoLog(program))
      gl.deleteProgram(program)
      return null
    }

    return program
  }

  const createProjectionMatrix = (width, height) => {
    const fieldOfView = 45 * Math.PI / 180
    const aspect = width / height
    const zNear = 0.1
    const zFar = 100.0
    const f = Math.tan(Math.PI * 0.5 - 0.5 * fieldOfView)
    const rangeInv = 1.0 / (zNear - zFar)

    return [
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (zNear + zFar) * rangeInv, -1,
      0, 0, zNear * zFar * rangeInv * 2, 0
    ]
  }

  const createRotationMatrix = (angle) => {
    const c = Math.cos(angle)
    const s = Math.sin(angle)

    return [
      c, -s, 0, 0,
      s, c, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ]
  }

  const multiplyMatrices = (a, b) => {
    const result = new Array(16)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        result[i * 4 + j] = 0
        for (let k = 0; k < 4; k++) {
          result[i * 4 + j] += a[i * 4 + k] * b[k * 4 + j]
        }
      }
    }
    return result
  }

  return (
    <div className="webgl-gallery">
      <div className="webgl-gallery-header">
        <h3>⚡ Galería WebGL</h3>
        <p className="webgl-description">
          Renderizado 3D de bajo nivel con WebGL API
        </p>
      </div>

      <div className="webgl-scenes-list">
        {scenes.map((scene, index) => (
          <div
            key={index}
            className={`webgl-scene-card ${selectedScene?.id === scene.id ? 'active' : ''}`}
            onClick={() => handleSceneSelect(scene)}
          >
            <div className="webgl-scene-preview">
              <div className="webgl-placeholder">{scene.icon || '⚡'}</div>
            </div>
            <div className="webgl-scene-info">
              <h4>{scene.name}</h4>
              <p>{scene.description}</p>
              <span className="webgl-type">{scene.type}</span>
            </div>
          </div>
        ))}
      </div>

      {selectedScene && (
        <div className="webgl-viewer">
          <div className="webgl-viewer-header">
            <h4>{selectedScene.name}</h4>
            <button 
              className="webgl-close-btn"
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
          <div className="webgl-viewer-content">
            <canvas ref={canvasRef} className="webgl-canvas" />
            {isLoading && (
              <div className="webgl-loading">
                <div className="webgl-spinner"></div>
                <p>Inicializando WebGL...</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default WebGLGallery

