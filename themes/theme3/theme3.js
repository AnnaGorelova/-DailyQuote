class Theme3Manager {
    constructor() {
        this.backgroundContainer = null;
        this.favoriteBtn = null;
        this.shareBtn = null;
        this.debugContainer = null; 
        this.timeZone = null; 
        this.progressTimer = null; 
        this.init();
    }

    init() {
        this.detectTimeZone();
        this.createBackground();
        this.createCustomButtons();
        this.forceCreateCounter(); 
        this.startTimeUpdate(); 
        this.applyThemeSpecificStyles();
        this.setupThemeEventListeners();
        this.setupButtonHandlers();
    }

    detectTimeZone() {
        try {
            this.timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            console.log('Detected timezone:', this.timeZone);
        } catch (e) {
            this.timeZone = 'UTC';
        }
    }

    getCurrentTime() {
        try {
            const now = new Date();
            
            const timeString = now.toLocaleTimeString('ru-RU', {
                timeZone: this.timeZone,
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            
            return timeString;
        } catch (e) {
            const now = new Date();
            const hours = now.getHours().toString().padStart(2, '0');
            const minutes = now.getMinutes().toString().padStart(2, '0');
            const seconds = now.getSeconds().toString().padStart(2, '0');
            return `${hours}:${minutes}:${seconds}`;
        }
    }

    updateTimeDisplay() {
        const counter = document.querySelector('.progress-text');
        if (counter) {
            const currentTime = this.getCurrentTime();
            counter.textContent = currentTime;
            
            if (typeof window.dispatchEvent === 'function') {
                window.dispatchEvent(new CustomEvent('progressUpdated', {
                    detail: { time: currentTime }
                }));
            }
        }
    }

    startTimeUpdate() {
        this.updateTimeDisplay();
        
        this.progressTimer = setInterval(() => {
            this.updateTimeDisplay();
        }, 1000);
        
        console.log('Time update started');
    }

    stopTimeUpdate() {
        if (this.progressTimer) {
            clearInterval(this.progressTimer);
            this.progressTimer = null;
            console.log('Time update stopped');
        }
    }

    createBackground() {
        if (this.backgroundContainer) {
            this.backgroundContainer.remove();
        }

        this.backgroundContainer = document.createElement('div');
        this.backgroundContainer.className = 'theme3-background';

        const bgElement = document.createElement('div');
        bgElement.className = 'theme3-bg-image';

        const curveAboveElement = document.createElement('div');
        curveAboveElement.className = 'theme3-curve-above';

        const curveMiddleElement = document.createElement('div');
        curveMiddleElement.className = 'theme3-curve-middle';

        const curveBottomElement = document.createElement('div');
        curveBottomElement.className = 'theme3-curve-bottom';

        const decorationElement = document.createElement('div');
        decorationElement.className = 'theme3-decoration';

        this.backgroundContainer.appendChild(bgElement);
        this.backgroundContainer.appendChild(curveAboveElement);
        this.backgroundContainer.appendChild(curveMiddleElement);
        this.backgroundContainer.appendChild(curveBottomElement);
        this.backgroundContainer.appendChild(decorationElement);

        document.body.insertBefore(this.backgroundContainer, document.body.firstChild);
    }

    forceCreateCounter() {
        const oldCounter = document.querySelector('.progress-text');
        if (oldCounter) {
            oldCounter.remove();
        }

        const currentTime = this.getCurrentTime();

        const counter = document.createElement('div');
        counter.className = 'progress-text';
        counter.id = 'theme3-counter';
        counter.textContent = currentTime;

        document.body.appendChild(counter);
    }

    showCounter() {
        const counter = document.querySelector('.progress-text');
        if (counter) {
            counter.style.display = 'flex !important';
            counter.style.visibility = 'visible !important';
            counter.style.opacity = '1 !important';
            counter.style.zIndex = '10000 !important';
            
        } else {
            console.error('Counter not found!');
            this.forceCreateCounter();
        }
    }

    createCustomButtons() {
        if (this.favoriteBtn) this.favoriteBtn.remove();
        if (this.shareBtn) this.shareBtn.remove();

        this.favoriteBtn = document.createElement('button');
        this.favoriteBtn.className = 'theme3-favorite-btn';
        this.favoriteBtn.title = 'Добавить в избранное';

        this.shareBtn = document.createElement('button');
        this.shareBtn.className = 'theme3-share-btn';
        this.shareBtn.title = 'Поделиться цитатой';

        document.body.appendChild(this.favoriteBtn);
        document.body.appendChild(this.shareBtn);
        
        console.log('Custom buttons created');
    }

    setupButtonHandlers() {
        if (this.favoriteBtn) {
            this.favoriteBtn.addEventListener('click', () => {
                this.addToFavorites();
            });
        }

        if (this.shareBtn) {
            this.shareBtn.addEventListener('click', () => {
                this.shareQuote();
            });
        }
    }

    addToFavorites() {
        if (typeof addToFavorites === 'function') {
            addToFavorites();
        } else {
            this.showNotification('Цитата добавлена в избранное!');
        }
    }

    shareQuote() {
        this.copyQuoteToClipboard(); 
    }

    copyQuoteToClipboard() {
        try {
            const quoteTextElement = document.querySelector('.quote-text');
            const quoteAuthorElement = document.querySelector('.quote-author');
            const quoteCategoryElement = document.querySelector('.quote-category');
            const quoteSourceElement = document.querySelector('.quote-source');
            
            if (!quoteTextElement) {
                this.showNotification('Цитата не найдена!');
                return;
            }
            
            let textToCopy = quoteTextElement.textContent || '';
            
            if (quoteAuthorElement && quoteAuthorElement.textContent.trim()) {
                textToCopy += `\n\n— ${quoteAuthorElement.textContent.trim()}`;
            }
            
            if (quoteCategoryElement && quoteCategoryElement.textContent.trim()) {
                textToCopy += `\nКатегория: ${quoteCategoryElement.textContent.trim()}`;
            }
            
            if (quoteSourceElement && quoteSourceElement.textContent.trim()) {
                textToCopy += `\nИсточник: ${quoteSourceElement.textContent.trim()}`;
            }
            
            textToCopy += `\n\nЦитата с QuotesApp`;
            
            navigator.clipboard.writeText(textToCopy)
                .then(() => {
                    this.showNotification('Цитата скопирована в буфер обмена!');
                })
                .catch(err => {
                    console.error('Ошибка при копировании:', err);
                    this.fallbackCopyTextToClipboard(textToCopy);
                });
        } catch (error) {
            console.error('Ошибка при копировании цитаты:', error);
            this.showNotification('Ошибка при копировании цитаты');
        }
    }

    fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            const successful = document.execCommand('copy');
            if (successful) {
                this.showNotification('Цитата скопирована в буфер обмена!');
            } else {
                this.showNotification('Не удалось скопировать цитату');
            }
        } catch (err) {
            console.error('Fallback copy error:', err);
            this.showNotification('Ошибка при копировании цитаты');
        }
        
        document.body.removeChild(textArea);
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 1rem 2rem;
            border-radius: 0.5rem;
            z-index: 10000;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 2000);
    }

    applyThemeSpecificStyles() {
        const oldStyles = document.querySelectorAll('style[data-dynamic-theme="theme3"]');
        oldStyles.forEach(style => style.remove());

        const style = document.createElement('style');
        style.setAttribute('data-dynamic-theme', 'theme3');
        style.textContent = `s
            
            .quote-card {
                background: transparent !important;
                box-shadow: none !important;
                border: none !important;
            }
            
            .header,
            .footer {
                background: transparent !important;
                box-shadow: none !important;
                border: none !important;
            }
        `;
        document.head.appendChild(style);

        this.applyNauryzFont();
    }

    applyNauryzFont() {
        const textElements = document.querySelectorAll(`
            .quote-text, 
            .quote-author, 
            .quote-category, 
            .quote-source, 
            .progress-text, 
            .date-display
        `);
        
        textElements.forEach(el => {
            el.style.fontFamily = "'NauryzRedKeds', sans-serif";
        });
    }

    setupThemeEventListeners() {
        document.addEventListener('quoteChanged', () => {
            setTimeout(() => {
                this.applyNauryzFont();
                this.showCounter();
            }, 50);
        });

        window.addEventListener('resize', () => {
            this.handleResize();
        });

        document.addEventListener('progressUpdated', (e) => {
            const counter = document.querySelector('.progress-text');
            if (counter && e.detail && e.detail.time) {
                counter.textContent = e.detail.time;
            }
        });
        
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.updateTimeDisplay();
            }
        });
    }

    handleResize() {
        setTimeout(() => {
            this.createBackground();
            this.showCounter();
        }, 100);
    }

    cleanup() {
        this.stopTimeUpdate();
        
        if (this.backgroundContainer) {
            this.backgroundContainer.remove();
            this.backgroundContainer = null;
        }
        
        if (this.favoriteBtn) {
            this.favoriteBtn.remove();
            this.favoriteBtn = null;
        }
        
        if (this.shareBtn) {
            this.shareBtn.remove();
            this.shareBtn = null;
        }
        
        const addedStyles = document.querySelectorAll('style[data-dynamic-theme="theme3"]');
        addedStyles.forEach(style => style.remove());
    }
}

if (window.themeManager) {
    window.Theme3Manager = Theme3Manager;
}

document.addEventListener('DOMContentLoaded', function() {
    const currentTheme = localStorage.getItem('selectedTheme') || 'theme1';
    
    if (currentTheme === 'theme3') {
        setTimeout(() => {
            window.theme3Manager = new Theme3Manager();
            console.log('Theme 3 manager initialized');
        }, 100);
    }
});

window.addEventListener('themeChanged', function(e) {
    const themeId = e.detail.theme;
    console.log('Theme changed to:', themeId);
    
    if (themeId === 'theme3') {
        if (!window.theme3Manager) {
            window.theme3Manager = new Theme3Manager();
        }
    } else {
        if (window.theme3Manager) {
            window.theme3Manager.cleanup();
            window.theme3Manager = null;
        }
    }
});

window.forceShowCounter = function() {
    const counter = document.querySelector('.progress-text');
    if (counter) {
        counter.style.display = 'flex';
        counter.style.visibility = 'visible';
        counter.style.opacity = '1';
        counter.style.zIndex = '10000';
        console.log('Counter forced to show:', counter);
    }
};

window.getCurrentTimeDebug = function() {
    if (window.theme3Manager) {
        const time = window.theme3Manager.getCurrentTime();
        console.log('Current time (debug):', time);
        return time;
    }
    return 'Manager not initialized';
};