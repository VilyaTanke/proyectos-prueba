import React, { useState, useRef, useEffect } from 'react'
import { useEnterAnimation } from '../hooks/useAnimation'
import Logo3D from './3DEffects/Logo3D'
import Extrusion3D from './3DEffects/Extrusion3D'
import AnimatedLogo from './AnimatedLogo'
import AnimatedLogoWithClassic from './AnimatedLogoWithClassic'
import AnimationGallery from './AnimationGallery'
import './LogoWorkspace.css'

/**
 * Workspace profesional para diseño de logos
 * Similar a Meshy.ai workspace
 */
function LogoWorkspace({ loadedImage, loadedImageUrl, onImageLoad }) {
  const [selectedAnimation, setSelectedAnimation] = useState(null)
  const [showLogo3D, setShowLogo3D] = useState(false)
  const [showExtrusion, setShowExtrusion] = useState(false)
  const [showAnimatedLogo, setShowAnimatedLogo] = useState(false)
  const [dynamicAnimationType, setDynamicAnimationType] = useState('glow') // 'glow', 'fade', 'outline', 'flow', 'pulse'
  const [svgElement, setSvgElement] = useState(null)
  const [workMode, setWorkMode] = useState('image') // 'image', 'model', 'texture', 'animate'
  const [modelSettings, setModelSettings] = useState({
    depth: 0.5,
    symmetry: 'off',
    bevel: true,
    bevelThickness: 0.02,
    bevelSize: 0.02
  })
  const [projectName, setProjectName] = useState('Mi Logo')
  const fileInputRef = useRef(null)
  const workspaceRef = useEnterAnimation('fade', 100)
  const svgContainerRef = useRef(null)

  // Detectar SVG cuando se renderiza
  useEffect(() => {
    if (!loadedImageUrl && svgContainerRef.current) {
      const svg = svgContainerRef.current.querySelector('svg')
      if (svg) {
        setSvgElement(svg)
      }
    } else {
      setSvgElement(null)
    }
  }, [loadedImageUrl])

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecciona un archivo de imagen válido')
        return
      }
      const imageUrl = URL.createObjectURL(file)
      onImageLoad && onImageLoad(file, imageUrl)
    }
    e.target.value = ''
  }

  const handleUpload = () => {
    fileInputRef.current?.click()
  }

  const handleDownload = () => {
    // Implementar descarga del modelo 3D
    alert('Funcionalidad de descarga próximamente')
  }

  const handleExport = (format) => {
    // Implementar exportación (GLB, OBJ, etc.)
    alert(`Exportar como ${format} próximamente`)
  }

  return (
    <div className="logo-workspace" ref={workspaceRef}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Toolbar superior */}
      <div className="workspace-toolbar">
        <div className="toolbar-left">
          <div className="mode-tabs">
            <button
              className={`mode-tab ${workMode === 'image' ? 'active' : ''}`}
              onClick={() => setWorkMode('image')}
            >
              <span className="mode-icon">🖼️</span>
              <span className="mode-text">Image</span>
            </button>
            <button
              className={`mode-tab ${workMode === 'model' ? 'active' : ''}`}
              onClick={() => setWorkMode('model')}
            >
              <span className="mode-icon">🎯</span>
              <span className="mode-text">Model</span>
            </button>
            <button
              className={`mode-tab ${workMode === 'texture' ? 'active' : ''}`}
              onClick={() => setWorkMode('texture')}
              disabled
            >
              <span className="mode-icon">🎨</span>
              <span className="mode-text">Texture</span>
            </button>
            <button
              className={`mode-tab ${workMode === 'animate' ? 'active' : ''}`}
              onClick={() => setWorkMode('animate')}
            >
              <span className="mode-icon">🎬</span>
              <span className="mode-text">Animate</span>
            </button>
          </div>
        </div>

        <div className="toolbar-right">
          <button className="workspace-btn secondary" onClick={handleDownload}>
            <span className="btn-icon">⬇️</span>
            <span className="btn-text">Download</span>
          </button>
          <button className="workspace-btn primary" onClick={() => setShowLogo3D(!showLogo3D)}>
            <span className="btn-icon">🎯</span>
            <span className="btn-text">{showLogo3D ? '2D View' : '3D View'}</span>
          </button>
        </div>
      </div>

      <div className="workspace-content">
        {/* Panel lateral izquierdo */}
        <aside className="workspace-sidebar">
          {workMode === 'image' && (
            <div className="sidebar-section">
              <h3 className="section-title">Upload Image</h3>
              <div className="upload-area" onClick={handleUpload}>
                {loadedImageUrl ? (
                  <div className="upload-preview">
                    <img src={loadedImageUrl} alt="Preview" />
                    <button className="change-image-btn" onClick={(e) => { e.stopPropagation(); handleUpload(); }}>
                      Change Image
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="upload-icon">📁</div>
                    <p className="upload-text">Click / Drag & Drop / Paste Image</p>
                    <p className="upload-hint">Supported: .png, .jpg, .jpeg, .webp<br />Max size: 20MB</p>
                  </>
                )}
              </div>
            </div>
          )}

          {workMode === 'model' && (
            <div className="sidebar-section">
              <h3 className="section-title">3D Model Settings</h3>
              
              <div className="setting-group">
                <label className="setting-label">Depth</label>
                <input
                  type="range"
                  min="0.1"
                  max="2"
                  step="0.1"
                  value={modelSettings.depth}
                  onChange={(e) => setModelSettings({ ...modelSettings, depth: parseFloat(e.target.value) })}
                  className="setting-slider"
                />
                <span className="setting-value">{modelSettings.depth}</span>
              </div>

              <div className="setting-group">
                <label className="setting-label">Symmetry</label>
                <div className="setting-toggle">
                  <button
                    className={`toggle-btn ${modelSettings.symmetry === 'off' ? 'active' : ''}`}
                    onClick={() => setModelSettings({ ...modelSettings, symmetry: 'off' })}
                  >
                    Off
                  </button>
                  <button
                    className={`toggle-btn ${modelSettings.symmetry === 'auto' ? 'active' : ''}`}
                    onClick={() => setModelSettings({ ...modelSettings, symmetry: 'auto' })}
                  >
                    Auto
                  </button>
                </div>
              </div>

              <div className="setting-group">
                <label className="setting-label">Bevel</label>
                <div className="setting-checkbox">
                  <input
                    type="checkbox"
                    checked={modelSettings.bevel}
                    onChange={(e) => setModelSettings({ ...modelSettings, bevel: e.target.checked })}
                  />
                  <span>Enable bevel edges</span>
                </div>
              </div>

              {modelSettings.bevel && (
                <>
                  <div className="setting-group">
                    <label className="setting-label">Bevel Thickness</label>
                    <input
                      type="range"
                      min="0.01"
                      max="0.1"
                      step="0.01"
                      value={modelSettings.bevelThickness}
                      onChange={(e) => setModelSettings({ ...modelSettings, bevelThickness: parseFloat(e.target.value) })}
                      className="setting-slider"
                    />
                    <span className="setting-value">{modelSettings.bevelThickness}</span>
                  </div>

                  <div className="setting-group">
                    <label className="setting-label">Bevel Size</label>
                    <input
                      type="range"
                      min="0.01"
                      max="0.1"
                      step="0.01"
                      value={modelSettings.bevelSize}
                      onChange={(e) => setModelSettings({ ...modelSettings, bevelSize: parseFloat(e.target.value) })}
                      className="setting-slider"
                    />
                    <span className="setting-value">{modelSettings.bevelSize}</span>
                  </div>
                </>
              )}

              <div className="setting-group">
                <label className="setting-label">Project Name</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="setting-input"
                  placeholder="Enter project name"
                />
              </div>

              <button
                className="generate-btn"
                onClick={() => {
                  if (loadedImageUrl || !loadedImage) {
                    setShowLogo3D(true)
                    setShowExtrusion(false)
                    setWorkMode('model')
                  } else {
                    alert('Por favor, carga una imagen primero')
                  }
                }}
                disabled={!loadedImageUrl && !loadedImage}
              >
                <span className="generate-icon">✨</span>
                <span className="generate-text">Generate 3D Model</span>
                <span className="generate-credits">1 min</span>
              </button>
            </div>
          )}

          {workMode === 'animate' && (
            <div className="sidebar-section">
              <h3 className="section-title">Dynamic Animations</h3>
              
              <div className="setting-group">
                <label className="setting-label">Animation Type</label>
                <div className="animation-type-selector">
                  <button
                    className={`animation-type-btn ${dynamicAnimationType === 'glow' ? 'active' : ''}`}
                    onClick={() => {
                      setDynamicAnimationType('glow')
                      setShowAnimatedLogo(true)
                      setShowLogo3D(false)
                      setShowExtrusion(false)
                    }}
                  >
                    <span className="type-icon">✨</span>
                    <span className="type-text">Glow</span>
                  </button>
                  <button
                    className={`animation-type-btn ${dynamicAnimationType === 'fade' ? 'active' : ''}`}
                    onClick={() => {
                      setDynamicAnimationType('fade')
                      setShowAnimatedLogo(true)
                      setShowLogo3D(false)
                      setShowExtrusion(false)
                    }}
                  >
                    <span className="type-icon">🌊</span>
                    <span className="type-text">Fade</span>
                  </button>
                  <button
                    className={`animation-type-btn ${dynamicAnimationType === 'outline' ? 'active' : ''}`}
                    onClick={() => {
                      setDynamicAnimationType('outline')
                      setShowAnimatedLogo(true)
                      setShowLogo3D(false)
                      setShowExtrusion(false)
                    }}
                  >
                    <span className="type-icon">📐</span>
                    <span className="type-text">Outline</span>
                  </button>
                  <button
                    className={`animation-type-btn ${dynamicAnimationType === 'flow' ? 'active' : ''}`}
                    onClick={() => {
                      setDynamicAnimationType('flow')
                      setShowAnimatedLogo(true)
                      setShowLogo3D(false)
                      setShowExtrusion(false)
                    }}
                  >
                    <span className="type-icon">🌊</span>
                    <span className="type-text">Flow</span>
                  </button>
                  <button
                    className={`animation-type-btn ${dynamicAnimationType === 'pulse' ? 'active' : ''}`}
                    onClick={() => {
                      setDynamicAnimationType('pulse')
                      setShowAnimatedLogo(true)
                      setShowLogo3D(false)
                      setShowExtrusion(false)
                    }}
                  >
                    <span className="type-icon">💓</span>
                    <span className="type-text">Pulse</span>
                  </button>
                </div>
              </div>

              <div className="setting-group">
                <label className="setting-label">Classic Animations</label>
                <AnimationGallery
                  onAnimationSelect={(animId) => {
                    setSelectedAnimation(animId)
                    setShowAnimatedLogo(false)
                    setShowLogo3D(false)
                    setShowExtrusion(false)
                  }}
                  selectedAnimation={selectedAnimation}
                />
              </div>
            </div>
          )}
        </aside>

        {/* Área de trabajo principal */}
        <main className="workspace-main">
          <div className="workspace-viewer">
            {showAnimatedLogo ? (
              <AnimatedLogo
                imageUrl={loadedImageUrl}
                svgElement={svgElement || (svgContainerRef.current?.querySelector('svg'))}
                animationType={dynamicAnimationType}
              />
            ) : showLogo3D ? (
              <Logo3D
                imageUrl={loadedImageUrl}
                svgElement={svgElement}
                depth={modelSettings.depth}
              />
            ) : showExtrusion ? (
              <Extrusion3D
                imageUrl={loadedImageUrl}
                depth={80}
                layers={25}
                rotationX={0}
                rotationY={0}
              />
            ) : selectedAnimation && loadedImageUrl ? (
              <AnimatedLogoWithClassic
                imageUrl={loadedImageUrl}
                svgElement={svgElement || (svgContainerRef.current?.querySelector('svg'))}
                animationId={selectedAnimation}
              />
            ) : loadedImageUrl ? (
              <div className="image-viewer">
                <img
                  src={loadedImageUrl}
                  alt="Logo"
                  className="viewer-image"
                />
              </div>
            ) : (
              <div className="empty-workspace" ref={svgContainerRef}>
                <div className="empty-icon">🎨</div>
                <h2 className="empty-title">Logo Animation Studio</h2>
                <p className="empty-subtitle">Carga una imagen o usa el texto por defecto</p>
                <svg width="400" height="400" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" style={{ maxWidth: '100%', maxHeight: '100%' }}>
                  <text x="200" y="200" textAnchor="middle" dominantBaseline="middle" 
                        fill="#00d4ff" fontSize="60" fontFamily="Arial, sans-serif">
                    Logo Animation Studio
                  </text>
                </svg>
              </div>
            )}
          </div>

          {/* Panel inferior con controles */}
          <div className="workspace-controls">
            <div className="controls-left">
              <button
                className="control-btn"
                onClick={() => {
                  setShowLogo3D(!showLogo3D)
                  setShowExtrusion(false)
                }}
                disabled={!loadedImageUrl && !loadedImage}
              >
                <span className="control-icon">🎯</span>
                <span className="control-text">3D Model</span>
              </button>
              <button
                className="control-btn"
                onClick={() => {
                  setShowExtrusion(!showExtrusion)
                  setShowLogo3D(false)
                }}
                disabled={!loadedImageUrl && !loadedImage}
              >
                <span className="control-icon">📐</span>
                <span className="control-text">Extrusion</span>
              </button>
              <button
                className="control-btn"
                onClick={() => {
                  if (selectedAnimation) {
                    // Aplicar animación
                  }
                }}
                disabled={!selectedAnimation}
              >
                <span className="control-icon">▶️</span>
                <span className="control-text">Play</span>
              </button>
            </div>

            <div className="controls-right">
              <div className="export-options">
                <button className="export-btn" onClick={() => handleExport('GLB')}>
                  <span className="export-icon">📦</span>
                  <span className="export-text">GLB</span>
                </button>
                <button className="export-btn" onClick={() => handleExport('OBJ')}>
                  <span className="export-icon">📦</span>
                  <span className="export-text">OBJ</span>
                </button>
                <button className="export-btn" onClick={() => handleExport('STL')}>
                  <span className="export-icon">📦</span>
                  <span className="export-text">STL</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default LogoWorkspace

