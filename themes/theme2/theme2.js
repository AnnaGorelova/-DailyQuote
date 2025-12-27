class Theme2Manager {
    constructor() {
        this.timeUpdateInterval = null;
        this.init();
    }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupTheme());
        } else {
            this.setupTheme();
        }
    }

    setupTheme() {
        this.createPapersheetElements();
        this.createQuotePaperBackground();
        this.createRopeElements();
        this.createElementsOnRopes();
        this.createClothespins();
        
        this.applyThemeSpecificStyles();
        this.startTimeUpdate();
        this.positionQuoteBlock();
    }

    createElementsOnRopes() {
        const theme2Container = document.createElement('div');
        theme2Container.className = 'theme2-elements';
        theme2Container.setAttribute('data-theme-element', 'true');
        
        const paperFavorite = this.createPaperElement('paper-favorite-top-left', '/images/paper.png');
        const favoriteBtn = this.createFavoriteButton('top-left');
        
        const paperCounter = this.createPaperElement('paper-counter-top-right', '/images/paper.png');
        const counter = this.createCounter('top-right');
        
        const paperShare = this.createPaperElement('paper-share-bottom-left', '/images/paper.png');
        const shareBtn = this.createShareButton('bottom-left');
        
        theme2Container.appendChild(paperFavorite);
        theme2Container.appendChild(favoriteBtn);
        theme2Container.appendChild(paperCounter);
        theme2Container.appendChild(counter);
        theme2Container.appendChild(paperShare);
        theme2Container.appendChild(shareBtn);
        
        document.body.appendChild(theme2Container);
    }

    createClothespins() {
        const clothespins = [
            { type: 'top', rope: 'top-left', class: 'clothespin-top-top-left' },
            { type: 'bottom', rope: 'top-left', class: 'clothespin-bottom-top-left' },
            { type: 'top', rope: 'top-right', class: 'clothespin-top-top-right' },
            { type: 'bottom', rope: 'top-right', class: 'clothespin-bottom-top-right' },
            { type: 'top', rope: 'bottom-left', class: 'clothespin-top-bottom-left' },
            { type: 'bottom', rope: 'bottom-left', class: 'clothespin-bottom-bottom-left' },
            { type: 'top', rope: 'bottom-right', class: 'clothespin-top-bottom-right' },
            { type: 'bottom', rope: 'bottom-right', class: 'clothespin-bottom-bottom-right' }
        ];
        
        clothespins.forEach(({ type, rope, class: className }) => {
            this.createClothespinElement(type, rope, className);
        });
    }

    createClothespinElement(type, rope, className) {
        const clothespin = document.createElement('div');
        clothespin.className = `clothespin clothespin-${type} ${className}`;
        clothespin.setAttribute('data-theme-element', 'true');
        
        if (type === 'bottom') {
            clothespin.style.zIndex = '-1';
        } else {
            clothespin.style.zIndex = '1001';
        }
        
        document.body.appendChild(clothespin);
        
        return clothespin;
    }

    createQuotePaperBackground() {
        const quotePaper = document.createElement('div');
        quotePaper.className = 'quote-paper-background';
        quotePaper.setAttribute('data-theme-element', 'true');
        
        quotePaper.style.backgroundImage = "url('/images/paper.png')";
        quotePaper.style.backgroundSize = 'contain';
        quotePaper.style.backgroundRepeat = 'no-repeat';
        quotePaper.style.backgroundPosition = 'center';
        
        document.body.appendChild(quotePaper);
    }

    createPapersheetElements() {
        const headerPapersheet = document.createElement('div');
        headerPapersheet.className = 'header-papersheet';
        headerPapersheet.setAttribute('data-theme-element', 'true');
        headerPapersheet.style.backgroundImage = "url('/images/papersheet.png')";
        headerPapersheet.style.backgroundSize = '100% 100%';
        headerPapersheet.style.backgroundRepeat = 'no-repeat';
        headerPapersheet.style.backgroundPosition = 'center';
        
        const footerPapersheet = document.createElement('div');
        footerPapersheet.className = 'footer-papersheet';
        footerPapersheet.setAttribute('data-theme-element', 'true');
        footerPapersheet.style.backgroundImage = "url('/images/papersheet.png')";
        footerPapersheet.style.backgroundSize = '100% 100%';
        footerPapersheet.style.backgroundRepeat = 'no-repeat';
        footerPapersheet.style.backgroundPosition = 'center';
        
        document.body.appendChild(headerPapersheet);
        document.body.appendChild(footerPapersheet);
    }

    createRopeElements() {
        const ropeContainer = document.createElement('div');
        ropeContainer.className = 'rope-container';
        ropeContainer.setAttribute('data-theme-element', 'true');
        
        const ropes = [
            { name: 'rope-top-left', className: 'rope-element rope-top-left' },
            { name: 'rope-top-right', className: 'rope-element rope-top-right' },
            { name: 'rope-bottom-left', className: 'rope-element rope-bottom-left' },
            { name: 'rope-bottom-right', className: 'rope-element rope-bottom-right' }
        ];
        
        ropes.forEach(rope => {
            const ropeElement = document.createElement('div');
            ropeElement.className = rope.className;
            ropeElement.setAttribute('data-theme-element', 'true');
            
            ropeElement.style.backgroundImage = "url('/images/rope.png')";
            ropeElement.style.backgroundSize = '100% 100%';
            ropeElement.style.backgroundRepeat = 'no-repeat';
            ropeElement.style.backgroundPosition = 'center';
            
            ropeContainer.appendChild(ropeElement);
        });
        
        document.body.appendChild(ropeContainer);
    }

    createFavoriteButton(position) {
        const favoriteBtn = document.createElement('button');
        favoriteBtn.className = `theme2-action theme2-favorite-btn-${position}`;
        favoriteBtn.setAttribute('data-theme-element', 'true');
        favoriteBtn.title = 'Добавить в избранное';
        
        Object.assign(favoriteBtn.style, {
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            pointerEvents: 'auto',
            zIndex: '1001'
        });
        
        const img = document.createElement('img');
        img.src = '/images/like.png';
        img.alt = 'В избранное';
        img.style.width = '60%';
        img.style.height = '60%';
        img.style.objectFit = 'contain';
        
        favoriteBtn.appendChild(img);
        
        favoriteBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.addToFavorites();
        });
        
        return favoriteBtn;
    }

    createCounter(position) {
        const counter = document.createElement('div');
        counter.className = `theme2-action theme2-counter-${position}`;
        counter.setAttribute('data-theme-element', 'true');
        counter.id = 'theme2-counter';
        
        Object.assign(counter.style, {
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            zIndex: '1001',
            fontSize: '1.5vw',
            color: '#000',
            fontWeight: 'bold'
        });
        
        this.updateCounterTime();
        
        return counter;
    }

createShareButton(position) {
    const shareBtn = document.createElement('button');
    shareBtn.className = `theme2-action theme2-share-btn-${position}`;
    shareBtn.setAttribute('data-theme-element', 'true');
    shareBtn.title = 'Копировать цитату'; 
    
    Object.assign(shareBtn.style, {
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 'none',
        background: 'none',
        cursor: 'pointer',
        pointerEvents: 'auto',
        zIndex: '1001'
    });
    
    const img = document.createElement('img');
    img.src = '/images/download.png';
    img.alt = 'Копировать'; 
    img.style.width = '60%';
    img.style.height = '60%';
    img.style.objectFit = 'contain';
    
    shareBtn.appendChild(img);
    
    shareBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.copyQuoteToClipboard(); 
    });
    
    return shareBtn;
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
            font-family: 'Marck Script', cursive;
            font-size: 1.2rem;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 2000);
    }

    shareQuote() {
        this.copyQuoteToClipboard(); 
    }

    createPaperElement(className, imagePath) {
        const paper = document.createElement('div');
        paper.className = `theme2-paper ${className}`;
        paper.setAttribute('data-theme-element', 'true');
        
        paper.style.backgroundImage = `url('${imagePath}')`;
        paper.style.backgroundSize = 'contain';
        paper.style.backgroundRepeat = 'no-repeat';
        paper.style.backgroundPosition = 'center';
        paper.style.position = 'absolute';
        paper.style.zIndex = '1000';
        paper.style.pointerEvents = 'none';
        
        return paper;
    }

    updateCounterTime() {
        const counter = document.getElementById('theme2-counter');
        if (!counter) return;
        
        const now = new Date();
        const timeString = now.toLocaleTimeString('ru-RU', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        counter.textContent = timeString;
    }

    startTimeUpdate() {
        this.updateCounterTime();
        this.timeUpdateInterval = setInterval(() => {
            this.updateCounterTime();
        }, 1000);
    }

    addToFavorites() {
        if (typeof window.addToFavorites === 'function') {
            window.addToFavorites();
        }
    }

    shareQuote() {
        if (typeof window.createShareModal === 'function') {
            window.createShareModal();
        }
    }

    applyThemeSpecificStyles() {
        const style = document.createElement('style');
        style.setAttribute('data-dynamic-theme', 'theme2');
        style.textContent = `
            .quote-actions,
            .action-btn:not(.theme2-action),
            #progress-text {
                display: none !important;
            }
            
            .theme2-action {
                opacity: 1 !important;
                visibility: visible !important;
            }
            
            .theme2-paper {
                background-size: contain !important;
                background-repeat: no-repeat !important;
                background-position: center !important;
            }
            
            .clothespin {
                background-size: contain !important;
                background-repeat: no-repeat !important;
                background-position: center !important;
                width: 5rem !important;
                height: 5rem !important;
            }
            
            .rope-element {
                background-size: 100% 100% !important;
                background-repeat: no-repeat !important;
                background-position: center !important;
            }
            
            .clothespin-bottom {
                z-index: -1 !important;
            }
            
            .clothespin-top {
                z-index: 10000 !important;
            }
            
            body {
                position: relative !important;
            }
            
            #theme2-counter {
                font-family: 'Marck Script', cursive !important;
                color: #000 !important;
                text-shadow: 1px 1px 2px rgba(0,0,0,0.3) !important;
            }
        `;
        document.head.appendChild(style);
    }

    positionQuoteBlock() {
        const quoteSelectors = [
            '.quote-container',
            '#quoteContainer', 
            '.quote-block',
            '[class*="quote"]',
            '.quote'
        ];
        
        let quoteBlock = null;
        
        for (const selector of quoteSelectors) {
            quoteBlock = document.querySelector(selector);
            if (quoteBlock) break;
        }
        
        if (quoteBlock) {
            Object.assign(quoteBlock.style, {
                position: 'relative',
                zIndex: '20',
                marginTop: '65vh',
                marginLeft: 'auto',
                marginRight: 'auto',
                maxWidth: '70vw',
                backgroundColor: 'transparent',
                padding: '40px'
            });
        }
    }

    cleanup() {
        this.stopTimeUpdate();
        
        const selectors = [
            '.header-papersheet',
            '.footer-papersheet',
            '.quote-paper-background',
            '.rope-container',
            '.theme2-elements',
            '.clothespin',
            '[data-theme-element="true"]'
        ];
        
        selectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => el.remove());
        });
        
        const addedStyles = document.querySelectorAll('style[data-dynamic-theme="theme2"]');
        addedStyles.forEach(style => style.remove());
        
        this.restoreQuoteBlock();
    }

    restoreQuoteBlock() {
        const quoteSelectors = [
            '.quote-container',
            '#quoteContainer', 
            '.quote-block',
            '[class*="quote"]',
            '.quote'
        ];
        
        for (const selector of quoteSelectors) {
            const quoteBlock = document.querySelector(selector);
            if (quoteBlock) {
                quoteBlock.style.cssText = '';
                break;
            }
        }
    }

    stopTimeUpdate() {
        if (this.timeUpdateInterval) {
            clearInterval(this.timeUpdateInterval);
            this.timeUpdateInterval = null;
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const currentTheme = localStorage.getItem('selectedTheme') || 'theme1';
    
    if (currentTheme === 'theme2') {
        setTimeout(() => {
            window.theme2Manager = new Theme2Manager();
        }, 300);
    }
});

window.addEventListener('themeChanged', function(e) {
    const themeId = e.detail.theme;
    
    if (themeId === 'theme2') {
        if (!window.theme2Manager) {
            window.theme2Manager = new Theme2Manager();
        }
    } else {
        if (window.theme2Manager) {
            window.theme2Manager.cleanup();
            window.theme2Manager = null;
        }
    }
});

if (window.themeManager) {
    window.Theme2Manager = Theme2Manager;
}