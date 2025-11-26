import React, { useState } from 'react'
import Header from './components/Header'
import MainLayout from './components/MainLayout'
import LogoWorkspace from './components/LogoWorkspace'
import PropertiesPanel from './components/PropertiesPanel'
import Engines3DView from './components/Engines3DView'
import './App.css'
import './styles/animations.css'
import './components/3DEffects/FlipCard.css'
import './components/3DEffects/IsometricGrid.css'
import './components/3DEffects/Shading3D.css'
import './components/3DEffects/Navigation3D.css'
import './components/3DEffects/Form3D.css'

function App() {
  const [currentView, setCurrentView] = useState('animations') // 'animations' o 'engines3d'
  const [loadedImage, setLoadedImage] = useState(null)
  const [loadedImageUrl, setLoadedImageUrl] = useState(null)

  const handleImageLoad = (file, imageUrl) => {
    setLoadedImage(file)
    setLoadedImageUrl(imageUrl)
    console.log('Imagen cargada:', file.name, imageUrl)
  }

  return (
    <div className="app">
      <Header 
        onViewChange={setCurrentView} 
        currentView={currentView}
        onImageLoad={handleImageLoad}
      />
      <div className="app-body">
        {currentView === 'animations' ? (
          <LogoWorkspace 
            loadedImage={loadedImage} 
            loadedImageUrl={loadedImageUrl}
            onImageLoad={handleImageLoad}
          />
        ) : (
          <Engines3DView />
        )}
      </div>
    </div>
  )
}

export default App

