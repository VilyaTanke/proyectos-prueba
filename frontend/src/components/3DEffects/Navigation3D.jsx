import React, { useState } from 'react'
import './Navigation3D.css'

/**
 * Componente de navegación con efecto 3D
 * Basado en: https://aulab.es/noticia/149/10-increibles-efectos-css-3d
 * Referencia: CodePen 3D Navigation Bar examples
 */
function Navigation3D({ items = [], onItemClick, className = '' }) {
  const [activeIndex, setActiveIndex] = useState(0)

  const handleItemClick = (item, index, e) => {
    e.stopPropagation()
    setActiveIndex(index)
    onItemClick && onItemClick(item, index)
  }

  return (
    <nav className={`navigation-3d ${className}`}>
      <ul className="navigation-3d-list">
        {items.map((item, index) => (
          <li
            key={index}
            className={`navigation-3d-item ${activeIndex === index ? 'active' : ''}`}
            onClick={(e) => handleItemClick(item, index, e)}
            style={{
              '--index': index,
              '--total': items.length
            }}
          >
            <div className="navigation-3d-link">
              {item.icon && <span className="navigation-icon">{item.icon}</span>}
              {item.label && <span className="navigation-label">{item.label}</span>}
            </div>
            <div className="navigation-3d-background"></div>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default Navigation3D

