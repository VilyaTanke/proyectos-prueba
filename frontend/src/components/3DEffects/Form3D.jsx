import React, { useState } from 'react'
import './Form3D.css'

/**
 * Componente de formulario con efecto 3D
 * Basado en: https://aulab.es/noticia/149/10-increibles-efectos-css-3d
 * Referencia: CodePen Input 3D Form examples
 */
function Form3D({ onSubmit, fields = [], className = '' }) {
  const [formData, setFormData] = useState({})
  const [focusedField, setFocusedField] = useState(null)

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit && onSubmit(formData)
  }

  return (
    <form className={`form-3d ${className}`} onSubmit={handleSubmit}>
      {fields.map((field, index) => (
        <div
          key={field.name}
          className={`form-3d-group ${focusedField === field.name ? 'focused' : ''}`}
          style={{ '--delay': `${index * 0.1}s` }}
        >
          <label className="form-3d-label">{field.label}</label>
          <div className="form-3d-input-wrapper">
            <input
              type={field.type || 'text'}
              name={field.name}
              placeholder={field.placeholder}
              value={formData[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              onFocus={() => setFocusedField(field.name)}
              onBlur={() => setFocusedField(null)}
              className="form-3d-input"
              required={field.required}
            />
            <div className="form-3d-input-shadow"></div>
          </div>
        </div>
      ))}
      <button type="submit" className="form-3d-submit">
        Enviar
      </button>
    </form>
  )
}

export default Form3D

