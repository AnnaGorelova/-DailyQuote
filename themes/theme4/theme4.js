class Theme4Manager {
    constructor() {
        this.timeZone = null;
        this.progressTimer = null;
        this.resizeHandler = null;
        this.init();
    }

    init() {
        console.log('Theme 4 (Время) initialized');
        this.detectTimeZone();
        this.customizeExistingElements();
        this.startTimeUpdate();
        this.applyThemeSpecificStyles();
        this.setupThemeEventListeners();
        
        setTimeout(() => {
            this.createPendulumRods();
            this.setupResizeHandler();
        }, 300);
    }

    setupResizeHandler() {
        this.resizeHandler = () => {
            this.createPendulumRods();
        };
        window.addEventListener('resize', this.resizeHandler);
    }

   customizeExistingElements() {
    this.removeCustomPendulum();
    
    const favoriteBtn = document.querySelector('.favorite-btn, button[onclick*="addToFavorites"], [title*="избранное"], .favorite-button');
    const copyBtn = document.querySelector('.copy-quote-btn, button[onclick*="copyQuote"], [title*="копировать"], #copy-btn');
    
    if (favoriteBtn) {
        favoriteBtn.classList.add('pendulum-button', 'favorite');
    } else {
        console.warn('Favorite button not found!');
    }
    
    if (copyBtn) {
        copyBtn.classList.add('pendulum-button', 'copy');
    } else {
        console.warn('Copy button not found!');
    }
    
    this.setupCounter();

    const header = document.querySelector('.header');
    if (header) {
        header.classList.add('theme4-header');
    }
    
    this.addHeaderRectangles();
    
    this.addInteractiveClockButtons();
}

    addHeaderRectangles() {
        const rectangleLeft = document.createElement('div');
        rectangleLeft.className = 'header-rectangle-left';
        
        const rectangleRight = document.createElement('div');
        rectangleRight.className = 'header-rectangle-right';
        
        document.body.appendChild(rectangleLeft);
        document.body.appendChild(rectangleRight);
    }

    addInteractiveClockButtons() {
        const clockButtonLeft = document.createElement('div');
        clockButtonLeft.className = 'footer-clock-button-left interactive-clock-button down';
        clockButtonLeft.dataset.state = 'down';
        
        const clockButtonRight = document.createElement('div');
        clockButtonRight.className = 'footer-clock-button-right interactive-clock-button down';
        clockButtonRight.dataset.state = 'down';
        
        function handleClockButtonClick(button) {
            const currentState = button.dataset.state;
            
            if (currentState === 'down') {
                button.classList.remove('down');
                button.classList.add('up');
                button.dataset.state = 'up';
            } else {
                button.classList.remove('up');
                button.classList.add('down');
                button.dataset.state = 'down';
            }
        }
        
        clockButtonLeft.addEventListener('click', function(e) {
            e.stopPropagation();
            handleClockButtonClick(this);
        });
        
        clockButtonRight.addEventListener('click', function(e) {
            e.stopPropagation();
            handleClockButtonClick(this);
        });
        
        document.body.appendChild(clockButtonLeft);
        document.body.appendChild(clockButtonRight);
        
        const oldButtons = document.querySelectorAll('.footer-clock-button-left:not(.interactive-clock-button), .footer-clock-button-right:not(.interactive-clock-button)');
        oldButtons.forEach(button => button.remove());
    }

    createPendulumRods() {
    const oldRods = document.querySelectorAll('.pendulum-rod');
    oldRods.forEach(rod => rod.remove());
    
    const quoteCard = document.querySelector('.quote-card');
    if (!quoteCard) return;
    
    const quoteRect = quoteCard.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    const quoteBottomY = quoteRect.top + scrollTop + quoteRect.height - 2;
    
    const quoteLeftX = quoteRect.left + (quoteRect.width * 0.25);    
    const quoteCenterX = quoteRect.left + quoteRect.width / 2;       
    const quoteRightX = quoteRect.left + (quoteRect.width * 0.75);   
    
    this.positionButtonsOnRods(quoteBottomY, quoteLeftX, quoteCenterX, quoteRightX);
}

positionButtonsOnRods(quoteBottomY, leftX, centerX, rightX) {
    const quoteCard = document.querySelector('.quote-card');
    if (!quoteCard) return;
    
    const quoteRect = quoteCard.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    const rodHeight = 480; 
    const rodCenterHeight = 180;
    const favoriteBtn = document.querySelector('.pendulum-button.favorite');
    if (favoriteBtn) {
        const leftRod = document.createElement('div');
        leftRod.className = 'pendulum-rod left';
        leftRod.style.top = `${quoteBottomY}px`;
        leftRod.style.left = `${leftX}px`;
        leftRod.style.width = '4px';
        leftRod.style.height = `${rodHeight}px`;
        document.body.appendChild(leftRod);
        
        const btnTop = quoteBottomY + rodHeight - 30; 
        const btnLeft = leftX - 48; 
        
        favoriteBtn.style.position = 'absolute';
        favoriteBtn.style.top = `${btnTop}px`;
        favoriteBtn.style.left = `${btnLeft}px`;
        favoriteBtn.style.width = '6rem';
        favoriteBtn.style.height = '6rem';
        favoriteBtn.style.margin = '0';
    }
    
    const counter = document.querySelector('.pendulum-counter');
    if (counter) {
        const centerRod = document.createElement('div');
        centerRod.className = 'pendulum-rod center';
        centerRod.style.top = `${quoteBottomY}px`;
        centerRod.style.left = `${centerX}px`;
        centerRod.style.width = '4px';
        centerRod.style.height = `${rodCenterHeight}px`;
        document.body.appendChild(centerRod);
        
        const counterTop = quoteBottomY + rodCenterHeight - 40; 
        const counterLeft = centerX - 40; 
        
        counter.style.position = 'absolute';
        counter.style.top = `${counterTop}px`;
        counter.style.left = `${counterLeft}px`;
        counter.style.transform = 'translate(0, 0)';
        counter.style.margin = '0';
    }
    
    const copyBtn = document.querySelector('.pendulum-button.copy');
    if (copyBtn) {
        const rightRod = document.createElement('div');
        rightRod.className = 'pendulum-rod right';
        rightRod.style.top = `${quoteBottomY}px`;
        rightRod.style.left = `${rightX}px`;
        rightRod.style.width = '4px';
        rightRod.style.height = `${rodHeight}px`;
        document.body.appendChild(rightRod);
        
        const btnTop = quoteBottomY + rodHeight - 30;
        const btnLeft = rightX - 48;
        
        copyBtn.style.position = 'absolute';
        copyBtn.style.top = `${btnTop}px`;
        copyBtn.style.left = `${btnLeft}px`;
        copyBtn.style.width = '6rem';
        copyBtn.style.height = '6rem';
        copyBtn.style.margin = '0';
    }
}

    setupCounter() {
        const oldCounter = document.querySelector('.pendulum-counter');
        if (oldCounter) oldCounter.remove();
        
        const counter = document.createElement('div');
        counter.className = 'pendulum-counter';
        
        const timeContainer = document.createElement('div');
        timeContainer.className = 'counter-time';
        
        const hoursSpan = document.createElement('span');
        const minutesSpan = document.createElement('span');
        const secondsSpan = document.createElement('span');
        
        hoursSpan.className = 'counter-hours';
        minutesSpan.className = 'counter-minutes';
        secondsSpan.className = 'counter-seconds';
        
        hoursSpan.textContent = '00';
        minutesSpan.textContent = '00';
        secondsSpan.textContent = '00';
        
        timeContainer.appendChild(hoursSpan);
        timeContainer.appendChild(minutesSpan);
        timeContainer.appendChild(secondsSpan);
        counter.appendChild(timeContainer);
        
        document.body.appendChild(counter);
        
        this.updateTimeDisplay();
    }

    removeCustomPendulum() {
        const elements = document.querySelectorAll('.pendulum-rod, .pendulum-counter');
        elements.forEach(el => el.remove());
    }

    detectTimeZone() {
        try {
            this.timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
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
            
            return timeString.split(':').join(' ');
        } catch (e) {
            const now = new Date();
            const hours = now.getHours().toString().padStart(2, '0');
            const minutes = now.getMinutes().toString().padStart(2, '0');
            const seconds = now.getSeconds().toString().padStart(2, '0');
            return `${hours} ${minutes} ${seconds}`;
        }
    }

    updateTimeDisplay() {
        const counter = document.querySelector('.counter-time');
        if (counter) {
            const timeString = this.getCurrentTime();
            const timeParts = timeString.split(' ');
            
            if (timeParts.length === 3) {
                const spans = counter.querySelectorAll('span');
                if (spans.length === 3) {
                    spans[0].textContent = timeParts[0]; 
                    spans[1].textContent = timeParts[1]; 
                    spans[2].textContent = timeParts[2]; 
                }
            }
        }
    }

    startTimeUpdate() {
        this.updateTimeDisplay();
        this.progressTimer = setInterval(() => {
            this.updateTimeDisplay();
        }, 1000);
    }

    stopTimeUpdate() {
        if (this.progressTimer) {
            clearInterval(this.progressTimer);
            this.progressTimer = null;
        }
    }

    applyThemeSpecificStyles() {
    const style = document.createElement('style');
    style.setAttribute('data-dynamic-theme', 'theme4');
    style.textContent = `
        .favorite-btn:not(.pendulum-button),
        .share-btn:not(.pendulum-button),
        #progress-text {
            display: none !important;
        }
        
        .quote-text,
        .quote-author,
        .quote-category,
        .quote-source,
        .date-display,
        .counter-time {
            font-family: 'Underdog' !important;
        }
        
        #scroll-to-top {
            z-index: 10000 !important;
            position: fixed !important;
        }
    `;
    document.head.appendChild(style);
}

    setupThemeEventListeners() {
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.updateTimeDisplay();
            }
        });
    }

    cleanup() {
        this.stopTimeUpdate();
        
        const pendulumButtons = document.querySelectorAll('.pendulum-button');
        pendulumButtons.forEach(btn => {
            btn.classList.remove('pendulum-button', 'favorite', 'share');
        });
        
        const pendulumCounters = document.querySelectorAll('.pendulum-counter');
        pendulumCounters.forEach(counter => counter.remove());
        
        const pendulumRods = document.querySelectorAll('.pendulum-rod');
        pendulumRods.forEach(rod => rod.remove());
        
        const headerRectangles = document.querySelectorAll('.header-rectangle-left, .header-rectangle-right');
        headerRectangles.forEach(rect => rect.remove());
        
        const interactiveButtons = document.querySelectorAll('.interactive-clock-button');
        interactiveButtons.forEach(button => button.remove());
        
        const header = document.querySelector('.header.theme4-header');
        if (header) {
            header.classList.remove('theme4-header');
        }
        
        const addedStyles = document.querySelectorAll('style[data-dynamic-theme="theme4"]');
        addedStyles.forEach(style => style.remove());
        
        if (this.resizeHandler) {
            window.removeEventListener('resize', this.resizeHandler);
            this.resizeHandler = null;
        }
    }
}

if (window.themeManager) {
    window.Theme4Manager = Theme4Manager;
}

document.addEventListener('DOMContentLoaded', function() {
    const currentTheme = localStorage.getItem('selectedTheme') || 'theme1';
    if (currentTheme === 'theme4') {
        setTimeout(() => {
            window.theme4Manager = new Theme4Manager();
        }, 100);
    }
});

window.addEventListener('themeChanged', function(e) {
    const themeId = e.detail.theme;
    
    if (themeId === 'theme4') {
        if (!window.theme4Manager) {
            window.theme4Manager = new Theme4Manager();
        }
    } else {
        if (window.theme4Manager) {
            window.theme4Manager.cleanup();
            window.theme4Manager = null;
        }
    }
});