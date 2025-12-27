class Theme1Manager {
    constructor() {
        this.circles = [];
        this.dailyRegenerationTimer = null; 
        this.init();
    }

    init() {
        this.moveActionsToCard();
        this.applyThemeSpecificStyles();
        this.setupThemeEventListeners();
        
        this.checkAndGenerateCircles();
        
        this.setupDailyRegenerationTimer();
        
        setTimeout(() => {
            this.ensureBackgroundIsVisible();
        }, 300);
    }

    ensureBackgroundIsVisible() {
        const circles = document.querySelectorAll('.circle');
        
        if (circles.length === 0) {
            this.createCircles();
        } else {
            circles.forEach(circle => {
                if (circle.style.opacity === '0' || circle.style.display === 'none') {
                    circle.style.opacity = '1';
                    circle.style.display = 'block';
                }
            });
        }
    }

    shouldGenerateCirclesToday() {
        const now = new Date();
        const today = now.toDateString(); 
        
        const lastGenerationDate = localStorage.getItem('theme1_last_generation_date');
        
        if (!lastGenerationDate || lastGenerationDate !== today) {
            return true;
        }
        
        return false;
    }

    checkAndGenerateCircles() {
        this.restoreExistingCircles();
        
        if (this.shouldGenerateCirclesToday()) {
            setTimeout(() => {
                this.createCircles();
            }, 100);
        }
    }

    restoreExistingCircles() {
        const storedCircles = localStorage.getItem('theme1_circles_data');
        
        if (storedCircles) {
            try {
                const circlesData = JSON.parse(storedCircles);
                const today = new Date().toDateString();
                
                if (circlesData.date === today && circlesData.circles && circlesData.circles.length > 0) {
                    
                    setTimeout(() => {
                        this.createCirclesFromData(circlesData);
                    }, 100);
                    return true;
                } else {
                    console.log('Сохраненные данные устарели или повреждены, создаем новые круги');
                }
            } catch (e) {
                console.log('Ошибка при восстановлении кругов:', e);
            }
        } else {
            console.log('Нет сохраненных данных о кругах');
        }
        return false;
    }

    createCirclesFromData(circlesData) {
        let container = document.querySelector('.circles-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'circles-container';
            document.body.appendChild(container);
        }

        container.innerHTML = '';
        this.circles = [];

        circlesData.circles.forEach((circleData, i) => {
            const circle = document.createElement('div');
            circle.className = 'circle';
            
            if (!circleData.width || !circleData.height || !circleData.left || !circleData.top || !circleData.background) {
                console.error(`Круг ${i} имеет некорректные данные, пропускаем`);
                return;
            }
            
            circle.style.width = `${circleData.width}px`;
            circle.style.height = `${circleData.height}px`;
            circle.style.left = `${circleData.left}px`;
            circle.style.top = `${circleData.top}px`;
            circle.style.background = circleData.background;
            circle.style.opacity = circleData.opacity || '1';
            circle.style.zIndex = '-1';
            
            container.appendChild(circle);
            this.circles.push(circle);
        });

        const today = new Date().toDateString();
        localStorage.setItem('theme1_last_generation_date', today);
    }

    saveCirclesData(circlesData) {
        const today = new Date().toDateString();
        const dataToSave = {
            date: today,
            circles: circlesData
        };
        
        try {
            localStorage.setItem('theme1_circles_data', JSON.stringify(dataToSave));
            localStorage.setItem('theme1_last_generation_date', today);
        } catch (e) {
            console.log('Не удалось сохранить данные кругов:', e);
        }
    }

    getRandomColor() {
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    }

    createCircles() {
        let container = document.querySelector('.circles-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'circles-container';
            document.body.appendChild(container);
        }

        container.innerHTML = '';
        this.circles = [];

        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        
        const header = document.querySelector('.header');
        const footer = document.querySelector('.footer');
        const quoteCard = document.getElementById('quote-card');
        
        const headerRect = header ? header.getBoundingClientRect() : { bottom: 0, height: 80 };
        const footerRect = footer ? footer.getBoundingClientRect() : { top: screenHeight - 60, height: 60 };
        const quoteCardRect = quoteCard ? quoteCard.getBoundingClientRect() : { 
            top: screenHeight * 0.3, 
            bottom: screenHeight * 0.7, 
            height: screenHeight * 0.4 
        };

        const zones = [
            {
                name: 'header',
                top: -screenHeight * 0.3, 
                bottom: headerRect.bottom + screenHeight * 0.2,
                left: 0,
                right: screenWidth
            },
            {
                name: 'quote',
                top: quoteCardRect.top - screenHeight * 0.2,
                bottom: quoteCardRect.bottom + screenHeight * 0.2,
                left: 0,
                right: screenWidth
            },
            {
                name: 'footer',
                top: footerRect.top - screenHeight * 0.2,
                bottom: screenHeight * 1.3, 
                left: 0,
                right: screenWidth
            }
        ];

        const baseCircleSize = screenWidth * (0.7 + Math.random() * 0.2);
        
        const circleCount = Math.floor(Math.random() * 3) + 3;
        
        const circlesData = [];

        for (let i = 0; i < circleCount; i++) {
            const circle = document.createElement('div');
            circle.className = 'circle';
            
            const circleSize = baseCircleSize * (0.9 + Math.random() * 0.1);
            
            const zone = zones[i % zones.length];
            
            let centerX, centerY;
            
            switch(zone.name) {
                case 'header':
                    centerX = Math.random() * screenWidth;
                    centerY = headerRect.bottom - circleSize * 0.3 + Math.random() * circleSize * 0.4;
                    break;
                case 'quote':
                    centerX = Math.random() * screenWidth;
                    centerY = quoteCardRect.top + (quoteCardRect.height / 2) + (Math.random() - 0.5) * circleSize * 0.6;
                    break;
                case 'footer':
                    centerX = Math.random() * screenWidth;
                    centerY = footerRect.top + circleSize * 0.3 - Math.random() * circleSize * 0.4;
                    break;
                default:
                    centerX = Math.random() * screenWidth;
                    centerY = Math.random() * screenHeight;
            }
            
            centerX = Math.max(circleSize / 2, Math.min(screenWidth - circleSize / 2, centerX));
            centerY = Math.max(circleSize / 2, Math.min(screenHeight - circleSize / 2, centerY));
            
            const left = centerX - circleSize / 2;
            const top = centerY - circleSize / 2;
            
            const centerColor = this.getRandomColor();
            const gradient = `radial-gradient(circle, ${centerColor} 0%, transparent 70%)`;
            
            circle.style.width = `${circleSize}px`;
            circle.style.height = `${circleSize}px`;
            circle.style.left = `${left}px`;
            circle.style.top = `${top}px`;
            circle.style.background = gradient;
            circle.style.opacity = '1'; 
            circle.style.zIndex = '-1';
            
            container.appendChild(circle);
            this.circles.push(circle);
            
            circlesData.push({
                width: circleSize,
                height: circleSize,
                left: left,
                top: top,
                background: gradient,
                opacity: '1'
            });
            
        }

        this.saveCirclesData(circlesData);
    }

    setupDailyRegenerationTimer() {
        if (this.dailyRegenerationTimer) {
            clearTimeout(this.dailyRegenerationTimer);
        }

        const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const now = new Date();
        
        const startOfDay = new Date(now.toLocaleString('en-US', { timeZone: userTimeZone }));
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(startOfDay);
        endOfDay.setHours(24, 0, 0, 0);
        
        const nowInUserZone = new Date(now.toLocaleString('en-US', { timeZone: userTimeZone }));
        const timeUntilMidnight = endOfDay.getTime() - nowInUserZone.getTime();
        
        this.dailyRegenerationTimer = setTimeout(() => {
            
            localStorage.removeItem('theme1_last_generation_date');
            localStorage.removeItem('theme1_circles_data');
            
            this.createCircles();
            
            this.setupDailyRegenerationTimer();
        }, timeUntilMidnight);
    }

    moveActionsToCard() {
    const quoteCard = document.getElementById('quote-card');
    const quoteActions = document.querySelector('.quote-actions');
    
    if (quoteCard && quoteActions) {
        if (quoteCard.contains(quoteActions)) {
            return;
        }
        
        quoteCard.style.position = 'relative';
        quoteCard.style.paddingBottom = '6rem';
        
        quoteCard.appendChild(quoteActions);
        
    } else {
        setTimeout(() => this.moveActionsToCard(), 100);
    }
}

    applyThemeSpecificStyles() {
        const style = document.createElement('style');
        style.setAttribute('data-dynamic-theme', 'theme1');
        style.textContent = `
            .quote-text,
            .quote-author,
            .quote-category,
            .quote-source,
            .progress-text,
            .date-display {
                font-family: 'Science Gothic', sans-serif !important;
            }
            
            .quote-card {
                position: relative !important;
                padding-bottom: 5rem !important;
            }
            
            .quote-actions {
                position: absolute !important;
                bottom: 1.5rem !important;
                left: 0 !important;
                right: 0 !important;
                display: flex !important;
                justify-content: center !important;
                align-items: center !important;
                gap: 1.5rem !important;
            }
        `;
        document.head.appendChild(style);
    }

    setupThemeEventListeners() {
        document.addEventListener('quoteChanged', () => {
            setTimeout(() => this.moveActionsToCard(), 50);
        });

        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    handleResize() {
        const hasCircles = this.circles && this.circles.length > 0;
        if (hasCircles) {
            console.log('Изменение размера, существующие круги обновляются');
        }
    }

    cleanup() {
        if (this.dailyRegenerationTimer) {
            clearTimeout(this.dailyRegenerationTimer);
            this.dailyRegenerationTimer = null;
        }
        
        const container = document.querySelector('.circles-container');
        if (container) {
            container.remove();
        }
        
        const addedStyles = document.querySelectorAll('style[data-dynamic-theme="theme1"]');
        addedStyles.forEach(style => style.remove());
        
        this.circles = [];
    }
}

if (window.themeManager) {
    window.Theme1Manager = Theme1Manager;
}

document.addEventListener('DOMContentLoaded', function() {
    window.Theme1Manager = Theme1Manager;
});

window.addEventListener('themeChanged', function(e) {
    const themeId = e.detail.theme;
    
    if (themeId === 'theme1') {
        if (!window.theme1Manager) {
            window.theme1Manager = new Theme1Manager();
        } else {
            window.theme1Manager.checkAndGenerateCircles();
        }
    } else {
        if (window.theme1Manager) {
            window.theme1Manager.cleanup();
            window.theme1Manager = null;
        }
    }
});

function applyTheme1Styles() {
    const quoteCard = document.getElementById('quote-card');
    const quoteActions = document.querySelector('.quote-actions');
    
    if (quoteCard && quoteActions) {
        if (!quoteCard.contains(quoteActions)) {
            quoteCard.appendChild(quoteActions);
        }
        
        const textElements = quoteCard.querySelectorAll('.quote-text, .quote-author, .quote-category, .quote-source');
        textElements.forEach(el => {
            el.style.fontFamily = "'Science Gothic', sans-serif";
        });
        
        const progressText = document.querySelector('.progress-text');
        if (progressText) {
            progressText.style.fontFamily = "'Science Gothic', sans-serif";
        }
        
        const dateDisplay = document.querySelector('.date-display');
        if (dateDisplay) {
            dateDisplay.style.fontFamily = "'Science Gothic', sans-serif";
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Theme1Manager, applyTheme1Styles };
}