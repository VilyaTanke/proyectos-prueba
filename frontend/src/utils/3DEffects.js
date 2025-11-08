/**
 * Utilidades para efectos 3D CSS
 * Basado en: https://aulab.es/noticia/149/10-increibles-efectos-css-3d
 * Referencias: CodePen 3D examples
 */

/**
 * Crear efecto de perspectiva 3D
 */
export const create3DPerspective = (element, perspective = 1000) => {
  if (!element) return;
  
  element.style.perspective = `${perspective}px`;
  element.style.perspectiveOrigin = 'center center';
  element.style.transformStyle = 'preserve-3d';
};

/**
 * Aplicar transformación 3D
 */
export const apply3DTransform = (element, x = 0, y = 0, z = 0, rotateX = 0, rotateY = 0, rotateZ = 0) => {
  if (!element) return;
  
  element.style.transform = `
    translate3d(${x}px, ${y}px, ${z}px)
    rotateX(${rotateX}deg)
    rotateY(${rotateY}deg)
    rotateZ(${rotateZ}deg)
  `;
};

/**
 * Crear sombra 3D dinámica basada en posición del mouse
 */
export const createDynamic3DShadow = (element, mouseX, mouseY, intensity = 1) => {
  if (!element) return;
  
  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  
  const offsetX = (mouseX - centerX) / rect.width;
  const offsetY = (mouseY - centerY) / rect.height;
  
  const shadowX = offsetX * 20 * intensity;
  const shadowY = offsetY * 20 * intensity;
  
  element.style.boxShadow = `
    ${shadowX}px ${shadowY}px 30px rgba(0, 0, 0, 0.3),
    0 0 20px rgba(0, 212, 255, 0.2)
  `;
  
  // Aplicar rotación 3D sutil
  apply3DTransform(
    element,
    0, 0, 10,
    offsetY * 5,
    offsetX * 5,
    0
  );
};

/**
 * Crear efecto de flip 3D
 */
export const create3DFlip = (element, isFlipped = false) => {
  if (!element) return;
  
  if (isFlipped) {
    element.style.transform = 'rotateY(180deg)';
  } else {
    element.style.transform = 'rotateY(0deg)';
  }
};

/**
 * Crear efecto isométrico
 */
export const createIsometricEffect = (element, depth = 20) => {
  if (!element) return;
  
  element.style.transformStyle = 'preserve-3d';
  element.style.transform = `translateZ(${depth}px)`;
  
  // Crear sombra isométrica
  const shadow = document.createElement('div');
  shadow.className = 'isometric-shadow';
  shadow.style.cssText = `
    position: absolute;
    bottom: -${depth / 2}px;
    left: ${depth / 2}px;
    right: -${depth / 2}px;
    height: ${depth}px;
    background: rgba(0, 0, 0, 0.3);
    transform: rotateX(90deg) translateZ(-${depth}px);
    transform-origin: top;
    border-radius: 0 0 10px 10px;
    filter: blur(10px);
    z-index: -1;
  `;
  
  element.style.position = 'relative';
  element.appendChild(shadow);
};

/**
 * Crear efecto de rotación 3D continua
 */
export const create3DRotation = (element, axis = 'Y', speed = 10) => {
  if (!element) return;
  
  let rotation = 0;
  
  const animate = () => {
    rotation += speed;
    if (rotation >= 360) rotation = 0;
    
    switch (axis.toLowerCase()) {
      case 'x':
        element.style.transform = `rotateX(${rotation}deg)`;
        break;
      case 'y':
        element.style.transform = `rotateY(${rotation}deg)`;
        break;
      case 'z':
        element.style.transform = `rotateZ(${rotation}deg)`;
        break;
      default:
        element.style.transform = `rotateY(${rotation}deg)`;
    }
    
    requestAnimationFrame(animate);
  };
  
  animate();
};

/**
 * Crear efecto de profundidad con múltiples capas
 */
export const createDepthLayers = (container, layers = 3, depth = 50) => {
  if (!container) return;
  
  container.style.perspective = '1000px';
  container.style.transformStyle = 'preserve-3d';
  
  const children = Array.from(container.children);
  
  children.forEach((child, index) => {
    const z = (index - (children.length - 1) / 2) * depth;
    child.style.transform = `translateZ(${z}px)`;
    child.style.transformStyle = 'preserve-3d';
  });
};

/**
 * Crear efecto de parallax 3D
 */
export const create3DParallax = (element, mouseX, mouseY, intensity = 0.1) => {
  if (!element) return;
  
  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  
  const offsetX = (mouseX - centerX) * intensity;
  const offsetY = (mouseY - centerY) * intensity;
  
  apply3DTransform(
    element,
    offsetX,
    offsetY,
    0,
    offsetY * 0.1,
    offsetX * 0.1,
    0
  );
};

/**
 * Crear efecto de card 3D con hover
 */
export const create3DCard = (element) => {
  if (!element) return;
  
  element.style.transformStyle = 'preserve-3d';
  element.style.transition = 'transform 0.3s ease';
  
  element.addEventListener('mouseenter', () => {
    element.style.transform = 'translateY(-10px) rotateX(5deg) rotateY(5deg)';
  });
  
  element.addEventListener('mouseleave', () => {
    element.style.transform = 'translateY(0) rotateX(0deg) rotateY(0deg)';
  });
  
  element.addEventListener('mousemove', (e) => {
    const rect = element.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    
    element.style.transform = `
      translateY(-10px)
      rotateX(${y * 10}deg)
      rotateY(${x * 10}deg)
    `;
  });
};

/**
 * Crear efecto de cubo 3D
 */
export const create3DCube = (container, size = 200) => {
  if (!container) return;
  
  container.style.width = `${size}px`;
  container.style.height = `${size}px`;
  container.style.position = 'relative';
  container.style.transformStyle = 'preserve-3d';
  container.style.transition = 'transform 0.5s ease';
  
  const faces = ['front', 'back', 'right', 'left', 'top', 'bottom'];
  const positions = [
    { transform: `translateZ(${size / 2}px)` },
    { transform: `translateZ(-${size / 2}px) rotateY(180deg)` },
    { transform: `rotateY(90deg) translateZ(${size / 2}px)` },
    { transform: `rotateY(-90deg) translateZ(${size / 2}px)` },
    { transform: `rotateX(90deg) translateZ(${size / 2}px)` },
    { transform: `rotateX(-90deg) translateZ(${size / 2}px)` },
  ];
  
  faces.forEach((face, index) => {
    const faceElement = document.createElement('div');
    faceElement.className = `cube-face cube-${face}`;
    faceElement.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      ${positions[index].transform}
      backface-visibility: hidden;
    `;
    container.appendChild(faceElement);
  });
};

