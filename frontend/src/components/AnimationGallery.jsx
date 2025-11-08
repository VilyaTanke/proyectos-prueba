import React, { useState, useMemo } from 'react'
import { useEnterAnimation } from '../hooks/useAnimation'
import FlipCard from './3DEffects/FlipCard'
import './AnimationGallery.css'

function AnimationGallery({ onAnimationSelect, selectedAnimation }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const galleryRef = useEnterAnimation('slide', 100)

  const animations = useMemo(() => [
    { id: 'flip', name: 'VideoBolt Flip', icon: '🔄', category: '3d', desc: 'Volteo 3D con brillos' },
    { id: 'reveal', name: 'Reveal', icon: '✨', category: 'entrada', desc: 'Revelación progresiva' },
    { id: 'rotate', name: 'Rotate', icon: '🔄', category: '3d', desc: 'Rotación continua' },
    { id: 'pulse', name: 'Pulse', icon: '💓', category: 'efecto', desc: 'Pulso rítmico' },
    { id: 'wave', name: 'Wave', icon: '🌊', category: 'efecto', desc: 'Onda suave' },
    { id: 'bounce', name: 'Bounce', icon: '⚡', category: 'entrada', desc: 'Rebote elástico' },
  ], [])

  const categories = useMemo(() => ['all', '3d', 'entrada', 'efecto'], [])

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
                className={`anim-card ${selectedAnimation === anim.id ? 'selected' : ''}`} 
                data-animation={anim.id}
              >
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

