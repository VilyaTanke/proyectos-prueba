export class AnimationEngine {
    constructor(logoContainer, svgManager) {
        this.logoContainer = logoContainer;
        this.svgManager = svgManager;
        this.isAnimating = false;
        this.appliedProperties = {
            scale: 1,
            rotation: 0,
            opacity: 1,
            transform: '',
            animationDuration: '',
            animationDelay: '',
            animationIterationCount: '',
            animationTimingFunction: ''
        };
    }

    setAppliedProperties(properties) {
        this.appliedProperties = { ...this.appliedProperties, ...properties };
    }

    applySavedProperties() {
        if (this.logoContainer) {
            if (this.appliedProperties.scale !== 1 || this.appliedProperties.rotation !== 0) {
                this.logoContainer.style.transform = `scale(${this.appliedProperties.scale}) rotate(${this.appliedProperties.rotation}deg)`;
            } else if (this.appliedProperties.transform) {
                this.logoContainer.style.transform = this.appliedProperties.transform;
            } else {
                this.logoContainer.style.transform = '';
            }

            if (this.appliedProperties.opacity !== 1) {
                this.logoContainer.style.opacity = this.appliedProperties.opacity;
            } else {
                this.logoContainer.style.opacity = '';
            }

            this.applyAnimationProperties();
        }
    }

    applyAnimationProperties() {
        if (!this.logoContainer) return;

        if (this.appliedProperties.animationDuration) {
            this.logoContainer.style.setProperty('animation-duration', this.appliedProperties.animationDuration, 'important');
        }
        if (this.appliedProperties.animationDelay) {
            this.logoContainer.style.setProperty('animation-delay', this.appliedProperties.animationDelay, 'important');
        }
        if (this.appliedProperties.animationIterationCount) {
            this.logoContainer.style.setProperty('animation-iteration-count', this.appliedProperties.animationIterationCount, 'important');
        }
        if (this.appliedProperties.animationTimingFunction) {
            this.logoContainer.style.setProperty('animation-timing-function', this.appliedProperties.animationTimingFunction, 'important');
        }
    }

    resetAnimation() {
        this.logoContainer.className = 'logo-container';
        this.logoContainer.style.animation = '';

        this.applySavedProperties();

        const strokeElements = document.querySelectorAll('.logo-stroke');
        strokeElements.forEach(element => {
            if (element) {
                const length = this.svgManager.getPathLength(element);
                element.style.strokeDasharray = length;
                element.style.strokeDashoffset = length;
                element.style.opacity = '0';
                element.style.transition = '';
                element.style.transform = '';
                element.style.filter = '';
                element.classList.remove('particle-element');
            }
        });

        const fillElements = document.querySelectorAll('.logo-fill');
        fillElements.forEach(element => {
            if (element) {
                element.style.opacity = '0';
                element.style.transition = '';
                element.style.transform = '';
                element.style.filter = '';
                element.classList.remove('particle-element');
            }
        });

        const fillGroup = document.querySelector('.logo-fill-group');
        if (fillGroup) {
            fillGroup.style.opacity = '0';
        }

        const shimmerElements = document.querySelectorAll('.logo-shimmer');
        shimmerElements.forEach(element => {
            if (element) {
                element.style.opacity = '0';
                element.style.animation = '';
            }
        });

        this.isAnimating = false;
    }

    showFillGroup() {
        const fillGroup = document.querySelector('.logo-fill-group');
        if (fillGroup) {
            fillGroup.style.transition = 'opacity 1s ease-in-out';
            fillGroup.style.opacity = '1';

            const fillElements = document.querySelectorAll('.logo-fill');
            fillElements.forEach((element) => {
                if (element) {
                    element.style.transition = 'opacity 0.5s ease-in-out';
                    element.style.opacity = '1';
                }
            });
        }
    }

    playAnimation(animationName) {
        if (this.isAnimating) return;

        // Mapeo de nombres de animación a funciones
        const animationMap = {
            'videobolt': this.playVideoBoltAnimation.bind(this),
            'reveal': this.playRevealAnimation.bind(this),
            'rotate': this.playRotateAnimation.bind(this),
            'pulse': this.playPulseAnimation.bind(this),
            'wave': this.playWaveAnimation.bind(this),
            'bounce': this.playBounceAnimation.bind(this),
            'zoom': this.playZoomAnimation.bind(this),
            'glow': this.playGlowAnimation.bind(this),
            'slide': this.playSlideAnimation.bind(this),
            // ... agregar resto de animaciones
        };

        if (animationMap[animationName]) {
            animationMap[animationName]();
        } else {
            // Animación genérica por clase
            this.playGenericAnimation(animationName);
        }
    }

    playGenericAnimation(animationName) {
        if (this.isAnimating) return;
        this.resetAnimation();
        this.isAnimating = true;

        this.showFillGroup();

        this.logoContainer.classList.add(`animate-${animationName}`);

        setTimeout(() => {
            this.applyAnimationProperties();
            this.applySavedProperties();
        }, 10);

        // Asumir que la mayoría de animaciones simples terminan o son loops
        // Si es loop, no seteamos isAnimating a false inmediatamente
        // Pero para permitir interacción, lo liberamos rápido
        setTimeout(() => {
            this.isAnimating = false;
        }, 500);
    }

    playVideoBoltAnimation() {
        this.resetAnimation();
        this.isAnimating = true;

        this.logoContainer.classList.add('animate-camera');
        setTimeout(() => {
            this.applyAnimationProperties();
            this.applySavedProperties();
        }, 10);

        setTimeout(() => {
            const strokeElements = document.querySelectorAll('.logo-stroke');
            strokeElements.forEach((element, index) => {
                if (element) {
                    const length = this.svgManager.getPathLength(element);
                    element.style.strokeDasharray = length;
                    element.style.strokeDashoffset = length;

                    setTimeout(() => {
                        element.style.transition = 'stroke-dashoffset 2s ease-out, opacity 0.5s ease-out';
                        element.style.strokeDashoffset = '0';
                        element.style.opacity = '1';
                    }, index * 50);
                }
            });
        }, 500);

        setTimeout(() => {
            this.logoContainer.classList.remove('animate-camera');
            this.logoContainer.classList.add('animate-flip3d');
            setTimeout(() => {
                this.applyAnimationProperties();
            }, 10);
        }, 3000);

        setTimeout(() => {
            this.logoContainer.classList.add('animate-shimmer');
            const shimmerElements = document.querySelectorAll('.logo-shimmer');
            shimmerElements.forEach((element, index) => {
                if (element) {
                    setTimeout(() => {
                        element.style.animation = 'shimmer 2s ease-in-out forwards';
                    }, index * 30);
                }
            });
        }, 3500);

        setTimeout(() => {
            this.logoContainer.classList.remove('animate-flip3d');
            this.logoContainer.classList.remove('animate-shimmer');

            const strokeElements = document.querySelectorAll('.logo-stroke');
            strokeElements.forEach(element => {
                if (element) {
                    element.style.transition = 'opacity 0.8s ease-out';
                    element.style.opacity = '0';
                }
            });

            this.showFillGroup();

            this.isAnimating = false;
        }, 6000);
    }

    playRevealAnimation() {
        this.resetAnimation();
        this.isAnimating = true;

        this.logoContainer.classList.add('animate-reveal');
        setTimeout(() => {
            this.applyAnimationProperties();
            this.applySavedProperties();
        }, 10);

        const strokeElements = document.querySelectorAll('.logo-stroke');
        strokeElements.forEach((element, index) => {
            if (element) {
                const length = this.svgManager.getPathLength(element);
                element.style.strokeDasharray = length;
                element.style.strokeDashoffset = length;

                setTimeout(() => {
                    element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                    element.style.strokeDashoffset = '0';
                    element.style.opacity = '1';
                }, index * 40);
            }
        });

        const totalStrokes = strokeElements.length;
        const maxDelay = totalStrokes * 40;
        const animationDuration = 1500;
        const totalTime = maxDelay + animationDuration;

        setTimeout(() => {
            this.showFillGroup();
            setTimeout(() => {
                this.isAnimating = false;
            }, 300);
        }, totalTime);
    }

    playRotateAnimation() {
        this.resetAnimation();
        this.isAnimating = true;

        this.logoContainer.classList.add('animate-rotate');
        setTimeout(() => {
            this.applyAnimationProperties();
            this.applySavedProperties();
        }, 10);

        const strokeElements = document.querySelectorAll('.logo-stroke');
        strokeElements.forEach((element, index) => {
            if (element) {
                const length = this.svgManager.getPathLength(element);
                element.style.strokeDasharray = length;
                element.style.strokeDashoffset = length;

                setTimeout(() => {
                    element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                    element.style.strokeDashoffset = '0';
                    element.style.opacity = '1';
                }, index * 30);
            }
        });

        const totalStrokes = strokeElements.length;
        const maxDelay = totalStrokes * 40;
        const animationDuration = 1500;
        const totalTime = maxDelay + animationDuration;

        setTimeout(() => {
            this.showFillGroup();
            setTimeout(() => {
                this.isAnimating = false;
            }, 300);
        }, totalTime);
    }

    playPulseAnimation() {
        this.resetAnimation();
        this.isAnimating = true;
        this.showFillGroup();
        this.logoContainer.classList.add('animate-pulse');
        setTimeout(() => {
            this.applyAnimationProperties();
            this.applySavedProperties();
        }, 10);
        setTimeout(() => {
            this.isAnimating = false;
        }, 100);
    }

    playWaveAnimation() {
        this.resetAnimation();
        this.isAnimating = true;
        this.showFillGroup();
        this.logoContainer.classList.add('animate-wave');
        setTimeout(() => {
            this.applyAnimationProperties();
            this.applySavedProperties();
        }, 10);
        setTimeout(() => {
            this.isAnimating = false;
        }, 100);
    }

    playBounceAnimation() {
        this.resetAnimation();
        this.isAnimating = true;
        this.showFillGroup();
        this.logoContainer.classList.add('animate-bounce');
        setTimeout(() => {
            this.applyAnimationProperties();
            this.applySavedProperties();
        }, 10);
        setTimeout(() => {
            this.isAnimating = false;
        }, 100);
    }

    playZoomAnimation() {
        this.resetAnimation();
        this.isAnimating = true;
        this.logoContainer.classList.add('animate-zoom');
        setTimeout(() => {
            this.applyAnimationProperties();
            this.applySavedProperties();
        }, 10);

        const strokeElements = document.querySelectorAll('.logo-stroke');
        strokeElements.forEach((element, index) => {
            if (element) {
                const length = this.svgManager.getPathLength(element);
                element.style.strokeDasharray = length;
                element.style.strokeDashoffset = length;

                setTimeout(() => {
                    element.style.transition = 'stroke-dashoffset 1.2s ease-out, opacity 0.5s ease-out';
                    element.style.strokeDashoffset = '0';
                    element.style.opacity = '1';
                }, index * 30);
            }
        });

        const totalStrokes = strokeElements.length;
        const maxDelay = totalStrokes * 30;
        const animationDuration = 1200;
        const totalTime = maxDelay + animationDuration;

        setTimeout(() => {
            this.showFillGroup();
            setTimeout(() => {
                this.isAnimating = false;
            }, 300);
        }, totalTime);
    }

    playGlowAnimation() {
        this.resetAnimation();
        this.isAnimating = true;
        this.showFillGroup();
        this.logoContainer.classList.add('animate-glow-anim');
        setTimeout(() => {
            this.applyAnimationProperties();
            this.applySavedProperties();
        }, 10);
        setTimeout(() => {
            this.isAnimating = false;
        }, 100);
    }

    playSlideAnimation() {
        this.resetAnimation();
        this.isAnimating = true;
        this.logoContainer.classList.add('animate-slide');
        setTimeout(() => {
            this.applyAnimationProperties();
            this.applySavedProperties();
        }, 10);

        const strokeElements = document.querySelectorAll('.logo-stroke');
        strokeElements.forEach((element, index) => {
            if (element) {
                const length = this.svgManager.getPathLength(element);
                element.style.strokeDasharray = length;
                element.style.strokeDashoffset = length;

                setTimeout(() => {
                    element.style.transition = 'stroke-dashoffset 1.5s ease-out, opacity 0.5s ease-out';
                    element.style.strokeDashoffset = '0';
                    element.style.opacity = '1';
                }, index * 30);
            }
        });

        const totalStrokes = strokeElements.length;
        const maxDelay = totalStrokes * 30;
        const animationDuration = 1500;
        const totalTime = maxDelay + animationDuration;

        setTimeout(() => {
            this.showFillGroup();
            setTimeout(() => {
                this.isAnimating = false;
            }, 300);
        }, totalTime);
    }
}
