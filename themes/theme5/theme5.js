class Theme5Manager {
    constructor() {
        this.backgroundContainer = null;
        this.wavesElement = null;
        this.cloudsContainer = null;
        this.init();
    }

    init() {
        this.createBackground();
        this.createClouds();
        this.applyThemeSpecificStyles();
        this.styleExistingButtons();
        this.setupThemeEventListeners();
        this.fixZIndexOrder();
    }

    createBackground() {
        let container = document.querySelector('.theme5-background');
        if (!container) {
            container = document.createElement('div');
            container.className = 'theme5-background';
            document.body.appendChild(container);
        }

        container.innerHTML = '';
        this.backgroundContainer = container;

        const redFireElement = document.createElement('div');
        redFireElement.className = 'theme5-fire theme5-redfire';
        redFireElement.style.backgroundImage = "url('/images/redfire.png')";
        
        const orangeFireElement = document.createElement('div');
        orangeFireElement.className = 'theme5-fire theme5-orangefire';
        orangeFireElement.style.backgroundImage = "url('/images/orangefire.png')";
        
        const yellowFireElement = document.createElement('div');
        yellowFireElement.className = 'theme5-fire theme5-yellowfire';
        yellowFireElement.style.backgroundImage = "url('/images/yellowfire.png')";

        const wavesElement = document.createElement('div');
        wavesElement.className = 'theme5-waves';
        wavesElement.style.backgroundImage = "url('/images/waves.png')";
        this.wavesElement = wavesElement;

        container.appendChild(redFireElement);
        container.appendChild(orangeFireElement);
        container.appendChild(yellowFireElement);
        container.appendChild(wavesElement);
    }

    createClouds() {
        let cloudsContainer = document.querySelector('.theme5-clouds-container');
        if (!cloudsContainer) {
            cloudsContainer = document.createElement('div');
            cloudsContainer.className = 'theme5-clouds-container';
            document.body.appendChild(cloudsContainer);
        }

        cloudsContainer.innerHTML = '';
        this.cloudsContainer = cloudsContainer;

        const bigCloud = document.createElement('div');
        bigCloud.className = 'theme5-big-cloud';
        bigCloud.style.backgroundImage = "url('/images/cloud.png')";
        cloudsContainer.appendChild(bigCloud);

        const cloudLeft = document.createElement('div');
        cloudLeft.className = 'theme5-cloud theme5-cloud-left';
        cloudLeft.style.backgroundImage = "url('/images/cloud.png')";
        cloudsContainer.appendChild(cloudLeft);

        const cloudRightTop = document.createElement('div');
        cloudRightTop.className = 'theme5-cloud theme5-cloud-right-top';
        cloudRightTop.style.backgroundImage = "url('/images/cloud.png')";
        cloudsContainer.appendChild(cloudRightTop);

        const cloudRightBottom = document.createElement('div');
        cloudRightBottom.className = 'theme5-cloud theme5-cloud-right-bottom';
        cloudRightBottom.style.backgroundImage = "url('/images/cloud.png')";
        cloudsContainer.appendChild(cloudRightBottom);
    
        const cloud4 = document.createElement('div');
        cloud4.className = 'theme5-cloud theme5-cloud-4';
        cloud4.style.backgroundImage = "url('/images/cloud.png')";
        cloudsContainer.appendChild(cloud4);

        const cloud5 = document.createElement('div');
        cloud5.className = 'theme5-cloud theme5-cloud-5';
        cloud5.style.backgroundImage = "url('/images/cloud.png')";
        cloudsContainer.appendChild(cloud5);
    }

    fixZIndexOrder() {
        
        setTimeout(() => {
            
            const wavesElement = this.wavesElement;
            const quoteActions = document.querySelector('.theme5-active .quote-actions');
            const cloudsContainer = this.cloudsContainer;
            
            if (!wavesElement || !quoteActions || !cloudsContainer) {
                setTimeout(() => this.fixZIndexOrder(), 100);
                return;
            }
            
            if (wavesElement.parentNode === this.backgroundContainer) {
                document.body.appendChild(wavesElement);
            }
            
        }, 300);
    }

    styleExistingButtons() {
        document.body.classList.add('theme5-active');
        
        const oldTriangleContainer = document.querySelector('.theme5-triangle-buttons');
        if (oldTriangleContainer) {
            oldTriangleContainer.remove();
        }
        
    }

    setupThemeEventListeners() {
    
        document.addEventListener('quoteChanged', () => {
            setTimeout(() => {
                this.applyComfortaaFont();
                this.fixZIndexOrder();
            }, 100);
        });

        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    applyThemeSpecificStyles() {
    const style = document.createElement('style');
    style.setAttribute('data-dynamic-theme', 'theme5');
    style.textContent = `
        
        .theme5-active .progress-text {
            z-index: 20 !important;
        }
        
        .theme5-active .favorite-btn {
            z-index: 22 !important;
        }
        
        .theme5-active .copy-quote-btn {
            z-index: 23 !important;
        }

        .theme5-cloud-left{
            z-index: -1 !important;
        }

        .theme5-cloud-5 {
            z-index: 21 !important;
        }
    `;
    document.head.appendChild(style);
    
    this.applyComfortaaFont();
}

    applyComfortaaFont() {
        const textElements = document.querySelectorAll(`
            .quote-text, 
            .quote-author, 
            .quote-category, 
            .quote-source, 
            .progress-text, 
            .date-display
        `);
        
        textElements.forEach(el => {
            el.style.fontFamily = "'Comfortaa', cursive";
            el.style.color = "#000000";
        });

        setTimeout(() => {
            const additionalElements = document.querySelectorAll(`
                .header, .footer, .quote-card
            `);
            additionalElements.forEach(el => {
                el.style.fontFamily = "'Comfortaa'";
            });
        }, 100);
    }

    handleResize() {
        setTimeout(() => {
            this.createBackground();
            this.createClouds();
            this.fixZIndexOrder();
        }, 150);
    }

    cleanup() {
      
        if (this.backgroundContainer) {
            this.backgroundContainer.remove();
            this.backgroundContainer = null;
        }
        
        if (this.cloudsContainer) {
            this.cloudsContainer.remove();
            this.cloudsContainer = null;
        }
        
        const wavesInBody = document.querySelector('.theme5-waves');
        if (wavesInBody && wavesInBody.parentNode === document.body) {
            wavesInBody.remove();
        }
        
        document.body.classList.remove('theme5-active');
        
        const addedStyles = document.querySelectorAll('style[data-dynamic-theme="theme5"]');
        addedStyles.forEach(style => style.remove());
    }
}

if (window.themeManager) {
    window.Theme5Manager = Theme5Manager;
}

document.addEventListener('DOMContentLoaded', function() {
    const currentTheme = localStorage.getItem('selectedTheme') || 'theme1';
    if (currentTheme === 'theme5') {
        window.theme5Manager = new Theme5Manager();
    }
});

window.addEventListener('themeChanged', function(e) {
    const themeId = e.detail.theme;
    
    if (themeId === 'theme5') {
     
        if (!window.theme5Manager) {
            window.theme5Manager = new Theme5Manager();
        }
    } else {
        if (window.theme5Manager) {
            window.theme5Manager.cleanup();
            window.theme5Manager = null;
        }
    }
});