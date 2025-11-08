import React from 'react'
import './PropertiesPanel.css'

function PropertiesPanel() {
  return (
    <aside className="properties-panel">
      <div className="panel-header">
        <h3>⚙️ Propiedades de Animación</h3>
      </div>
      <div className="panel-content">
        <div className="property-group">
          <label className="property-label">Duración (s)</label>
          <input type="range" min="0.5" max="5" step="0.1" defaultValue="2" className="property-slider" />
          <span className="property-value">2s</span>
        </div>
        
        <div className="property-group">
          <label className="property-label">Delay (s)</label>
          <input type="range" min="0" max="2" step="0.1" defaultValue="0" className="property-slider" />
          <span className="property-value">0s</span>
        </div>
        
        <div className="property-group">
          <label className="property-label">Iteraciones</label>
          <select className="property-select" defaultValue="1">
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="infinite">Infinito</option>
          </select>
        </div>
        
        <div className="property-group">
          <label className="property-label">Easing</label>
          <select className="property-select" defaultValue="ease">
            <option value="ease">Ease</option>
            <option value="ease-in">Ease In</option>
            <option value="ease-out">Ease Out</option>
            <option value="ease-in-out">Ease In Out</option>
            <option value="linear">Linear</option>
          </select>
        </div>
        
        <div className="property-group">
          <label className="property-label">Escala</label>
          <input type="range" min="0.5" max="2" step="0.1" defaultValue="1" className="property-slider" />
          <span className="property-value">1x</span>
        </div>
        
        <div className="property-group">
          <label className="property-label">Rotación (°)</label>
          <input type="range" min="0" max="360" step="1" defaultValue="0" className="property-slider" />
          <span className="property-value">0°</span>
        </div>
        
        <div className="property-group">
          <label className="property-label">Opacidad</label>
          <input type="range" min="0" max="1" step="0.1" defaultValue="1" className="property-slider" />
          <span className="property-value">100%</span>
        </div>
        
        <div className="property-actions">
          <button className="property-btn">Aplicar</button>
          <button className="property-btn secondary">Resetear</button>
        </div>
      </div>
    </aside>
  )
}

export default PropertiesPanel

