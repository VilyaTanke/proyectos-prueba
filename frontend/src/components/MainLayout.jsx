import React from 'react'
import AnimationGallery from './AnimationGallery'
import LogoDisplay from './LogoDisplay'
import './MainLayout.css'

function MainLayout({ loadedImage, loadedImageUrl }) {
  return (
    <div className="main-layout">
      <aside className="sidebar">
        <AnimationGallery />
      </aside>
      <main className="main-content">
        <LogoDisplay loadedImage={loadedImage} loadedImageUrl={loadedImageUrl} />
      </main>
    </div>
  )
}

export default MainLayout

