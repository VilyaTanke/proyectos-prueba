import React from 'react'
import './IsometricGrid.css'

/**
 * Componente de grid isométrico 3D
 * Basado en: https://codemyui.com/3d-responsive-isometric-grid-ecommerce-layout/
 * Referencia: CodePen isometric grid examples
 */
function IsometricGrid({ items = [], onItemClick }) {
  const handleItemClick = (item, index, e) => {
    e.stopPropagation()
    onItemClick && onItemClick(item, index)
  }

  return (
    <div className="isometric-container">
      <div className="isometric-grid">
        {items.map((item, index) => (
          <div
            key={index}
            className="isometric-item"
            onClick={(e) => handleItemClick(item, index, e)}
            style={{
              '--delay': `${index * 0.1}s`
            }}
          >
            <div className="isometric-item-content">
              {item.icon && <div className="isometric-icon">{item.icon}</div>}
              {item.title && <h3 className="isometric-title">{item.title}</h3>}
              {item.description && (
                <p className="isometric-description">{item.description}</p>
              )}
            </div>
            <div className="isometric-item-shadow"></div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default IsometricGrid

