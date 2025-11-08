import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

console.log('🚀 Iniciando Logo Animation Studio...')

const rootElement = document.getElementById('root')
if (!rootElement) {
  console.error('❌ No se encontró el elemento #root')
} else {
  console.log('✅ Elemento #root encontrado')
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
  console.log('✅ Aplicación renderizada')
}

