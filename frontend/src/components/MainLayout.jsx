import React, { useState } from 'react'
import AnimationGallery from './AnimationGallery'
import LogoDisplay from './LogoDisplay'
import './MainLayout.css'

function MainLayout({ loadedImage, loadedImageUrl }) {
  const [selectedAnimation, setSelectedAnimation] = useState(null)

  return (
    <div className="main-layout">
      <aside className="sidebar">
        <AnimationGallery 
          onAnimationSelect={setSelectedAnimation}
          selectedAnimation={selectedAnimation}
        />
      </aside>
      <main className="main-content">
        <LogoDisplay 
          loadedImage={loadedImage} 
          loadedImageUrl={loadedImageUrl}
          selectedAnimation={selectedAnimation}
        />
      </main>
    </div>
  )
}

export default MainLayout

