import React, { useState, useMemo } from 'react'
import { useEnterAnimation } from '../hooks/useAnimation'
import { allAnimations, getCategories } from '../utils/animationLibrary'
import FlipCard from './3DEffects/FlipCard'
import './AnimationGallery.css'

function AnimationGallery({ onAnimationSelect, selectedAnimation }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const galleryRef = useEnterAnimation('slide', 100)

  // Convertir todas las animaciones a formato de galería
  const animations = useMemo(() => {
    return Object.entries(allAnimations).map(([id, anim]) => ({
      id,
      name: anim.name,
      icon: anim.icon,
      category: anim.category,
      desc: anim.desc || `${anim.name} animation`,
      premium: anim.category === 'premium' || anim.category === '3d'
    }))
  }, [])

  const categories = useMemo(() => {
    const cats = getCategories()
    return ['all', ...cats]
  }, [])

  const filteredAnimations = useMemo(() => {
    return animations.filter(anim => {
      const matchesSearch = anim.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = selectedCategory === 'all' || anim.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }, [animations, searchTerm, selectedCategory])

  return (
    <div className="animation-selector" ref={galleryRef}>
      <h3 className="selector-title">Galería de Animaciones</h3>
      
      <div className="gallery-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Buscar animación..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="category-filters">
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation()
                setSelectedCategory(cat)
              }}
            >
              {cat === 'all' ? 'Todas' : cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="animation-gallery">
        {filteredAnimations.map(anim => (
          <FlipCard
            key={anim.id}
            frontContent={
              <div 
                className={`anim-card ${selectedAnimation === anim.id ? 'selected' : ''} ${anim.premium ? 'premium' : ''}`} 
                data-animation={anim.id}
              >
                {anim.premium && <span className="premium-badge">⭐ Premium</span>}
                <div className="anim-icon">{anim.icon}</div>
                <div className="anim-name">{anim.name}</div>
                <div className="anim-desc">{anim.desc}</div>
              </div>
            }
            backContent={
              <div className="anim-card-back">
                <div className="anim-icon">{anim.icon}</div>
                <div className="anim-name">{anim.name}</div>
                <p className="anim-info">Categoría: {anim.category}</p>
                <button 
                  className="anim-play-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    onAnimationSelect && onAnimationSelect(anim.id)
                  }}
                >
                  ▶️ Reproducir
                </button>
              </div>
            }
            className="anim-card-flip"
          />
        ))}
      </div>
    </div>
  )
}

export default AnimationGallery

